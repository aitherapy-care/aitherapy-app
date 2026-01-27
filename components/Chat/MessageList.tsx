import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  FlatList,
  LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  Text,
  View,
  type ViewToken,
} from 'react-native';
import { KeyboardEvents } from 'react-native-keyboard-controller';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { type UIMessage } from '@convex-dev/agent/react';
import { formatDate } from '@utils';
import { ArrowDown } from 'lucide-react-native';

import { useUserStore } from '@store/userStore';

import Message from '@components/Message/Message';

import { ChatConfig } from './config';

import UpgradeButton from './UpgradeButton';

type MessageListProps = {
  data: UIMessage[];
  isPlayground: boolean;
  isUserPremium: boolean;
  isFirstSession: boolean;
  status: 'CanLoadMore' | 'LoadingFirstPage' | 'LoadingMore' | 'Exhausted';
  isLoading: boolean;
  isScrollEnabled: boolean;
  loadMore: (numItems: number) => void;
};

type ScrollDownButtonProps = {
  isVisible: boolean;
  onPress: () => void;
};

const HEADER_HEIGHT = 48;

const ScrollDownButton = memo(
  ({ onPress, isVisible }: ScrollDownButtonProps) => (
    <Pressable
      className={`absolute bottom-32 left-[50%] z-30 -translate-x-[50%] rounded-full bg-primary/80 p-4 transition-all ${
        isVisible ? 'animate-fade-in' : 'animate-fade-out'
      }`}
      onPress={onPress}
    >
      <ArrowDown size={20} color="#fff" />
    </Pressable>
  ),
);

ScrollDownButton.displayName = 'ScrollDownButton';

/**
 * OPTIMIZATION 1: Extracted and Memoized List Item
 * This prevents the entire list from re-rendering when a new token arrives.
 * Only the changing message will re-render.
 */
const MessageListItem = memo(
  ({
    message,
    prevMessage,
    isFirstMessage,
    isLastMessage,
    showUnlockHistory,
    onLayout,
  }: {
    message: UIMessage;
    prevMessage: UIMessage | null;
    isFirstMessage: boolean;
    isLastMessage: boolean;
    showUnlockHistory: boolean;
    onLayout?: (event: LayoutChangeEvent) => void;
  }) => {
    const isPendingUserMessage =
      message.role === 'user' && message.status !== 'success';
    const isEmptyUserMessage = message.role === 'user' && !message.text.length;

    if (isPendingUserMessage || isEmptyUserMessage) {
      return <View style={{ width: 0, height: 0 }} />;
    }

    if (showUnlockHistory && isFirstMessage) {
      return (
        <View className="flex items-center justify-center" onLayout={onLayout}>
          <Message
            className="opacity-5"
            message={message}
            data-message-id={message.key}
          />
          <View className="absolute z-10 flex flex-col items-center justify-center gap-6 py-12">
            <Text className="font-poppins-medium text-2xl">
              Unlock full chat history.
            </Text>
            <UpgradeButton />
          </View>
        </View>
      );
    }

    const shouldAddDayIndicator =
      isFirstMessage ||
      (prevMessage &&
        new Date(message._creationTime).toLocaleDateString() !==
          new Date(prevMessage._creationTime).toLocaleDateString());

    if (!shouldAddDayIndicator) {
      return (
        <View onLayout={isLastMessage ? onLayout : undefined}>
          <Message
            message={message}
            data-message-id={message.key}
            className={
              isLastMessage && message.status === 'pending'
                ? 'animate-slide-up'
                : ''
            }
          />
        </View>
      );
    }

    const formattedDate = formatDate(new Date(message._creationTime));

    return (
      <View className="gap-2" onLayout={isLastMessage ? onLayout : undefined}>
        <Text className="backdrop-blur-xs max-w-fit self-center rounded-full bg-neutral-50 px-3 py-1 font-poppins-semibold text-sm text-neutral-700 transition-opacity duration-300 sm:text-sm">
          {formattedDate}
        </Text>
        <Message
          message={message}
          data-message-id={message.key}
          className={
            isLastMessage && message.status === 'pending'
              ? 'animate-slide-up'
              : ''
          }
        />
      </View>
    );
  },
  (prev, next) => {
    return (
      prev.message === next.message &&
      prev.prevMessage === next.prevMessage &&
      prev.isLastMessage === next.isLastMessage &&
      prev.isFirstMessage === next.isFirstMessage &&
      prev.showUnlockHistory === next.showUnlockHistory
    );
  },
);

MessageListItem.displayName = 'MessageListItem';

export default function MessageList({
  data,
  isFirstSession,
  isPlayground,
  isScrollEnabled,
  isUserPremium,
  status,
  loadMore,
}: MessageListProps) {
  const [visibleDate, setVisibleDate] = useState('');
  const [isDateVisible, setIsDateVisible] = useState(false);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [isScrollDownButtonVisible, setIsScrollDownButtonVisible] =
    useState(false);

  const [lastMessageHeight, setLastMessageHeight] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  const messagesRef = useRef<FlatList>(null);
  const lastMessageKeyRef = useRef<string | null>(null);

  // Behavior tracking refs
  const dateHighlighterVisibilityTimeoutRef = useRef<number | null>(null);
  const scrollDownButtonVisibilityTimeoutRef = useRef<number | null>(null);
  const isLoadingMoreRef = useRef(false);
  const isUserTouchingRef = useRef(false);
  const initialScrollRef = useRef(false);

  const animatedBottomSpacerHeight = useSharedValue(0);

  const {
    aitPlaygroundMessages,
    userPlaygroundMessages,
    receiveAitPlaygroundMessage,
    receiveUserPlaygroundMessage,
  } = useUserStore();

  const lastMessage = data.at(-1);
  const isStreaming =
    lastMessage?.role === 'assistant' &&
    (lastMessage?.status === 'pending' || lastMessage?.status === 'streaming');

  const showUnlockHistory =
    !isPlayground &&
    !isUserPremium &&
    !isFirstSession &&
    data.length >= ChatConfig.freemiumMessageCount - 1;

  const animatedBottomSpacerStyle = useAnimatedStyle(() => ({
    height: animatedBottomSpacerHeight.value,
    width: 1,
  }));

  const handleLastMessageLayout = useCallback((event: LayoutChangeEvent) => {
    const newHeight = event.nativeEvent.layout.height;
    setLastMessageHeight(prev =>
      Math.abs(prev - newHeight) > 1 ? newHeight : prev,
    );
  }, []);

  const handleLoadMore = useCallback(async () => {
    if (
      !isUserPremium ||
      status !== 'CanLoadMore' ||
      isLoadingMoreRef.current ||
      !initialScrollRef.current
    )
      return;

    isLoadingMoreRef.current = true;
    loadMore(ChatConfig.messageCountPerPage);
    isLoadingMoreRef.current = false;
  }, [isUserPremium, loadMore, status]);

  const renderItem = useCallback(
    ({ index, item }: { item: UIMessage; index: number }) => {
      return (
        <MessageListItem
          message={item}
          prevMessage={data[index - 1] ?? null}
          isFirstMessage={index === 0}
          isLastMessage={index === data.length - 1}
          showUnlockHistory={showUnlockHistory}
          onLayout={
            index === data.length - 1 ? handleLastMessageLayout : undefined
          }
        />
      );
    },
    [data, showUnlockHistory, handleLastMessageLayout],
  );

  const scrollToLastMessage = useCallback(() => {
    if (!messagesRef.current || !data.length) return;

    messagesRef.current.scrollToIndex({
      animated: true,
      index: data.length - 1,
      viewPosition: 0,
      viewOffset: 16,
    });
  }, [data.length]);

  const handleKeyboardWillOpen = useCallback(() => {
    if (isUserScrolling) return;
    scrollToLastMessage();
  }, [isUserScrolling, scrollToLastMessage]);

  useEffect(() => {
    const keyboardListener = KeyboardEvents.addListener(
      'keyboardWillShow',
      handleKeyboardWillOpen,
    );
    return () => keyboardListener.remove();
  }, [handleKeyboardWillOpen]);

  useLayoutEffect(() => {
    if (lastMessage?.role === 'user') return;

    let targetHeight;
    if (isStreaming) {
      targetHeight = Math.max(0, viewportHeight - 54);
    } else {
      targetHeight = Math.max(
        20,
        viewportHeight - (HEADER_HEIGHT + lastMessageHeight - 16),
      );
    }

    animatedBottomSpacerHeight.value = withTiming(targetHeight, {
      duration: 200,
    });
  }, [isStreaming, lastMessageHeight, lastMessage?.role, viewportHeight]);

  useEffect(() => {
    if (!lastMessage || !isPlayground) return;

    if (
      data.length >
      aitPlaygroundMessages.length + userPlaygroundMessages.length
    ) {
      if (lastMessage?.role === 'assistant') {
        receiveAitPlaygroundMessage(lastMessage.key);
      } else if (lastMessage?.role === 'user') {
        receiveUserPlaygroundMessage(lastMessage.key);
      }
    }
  }, [data.length, isPlayground]);

  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        const bottomMessage = viewableItems[viewableItems.length - 1]
          .item as UIMessage;
        if (!bottomMessage) return;

        const date = formatDate(new Date(bottomMessage._creationTime));
        setVisibleDate(date);
        setIsDateVisible(true);

        if (dateHighlighterVisibilityTimeoutRef.current) {
          clearTimeout(dateHighlighterVisibilityTimeoutRef.current);
        }
        dateHighlighterVisibilityTimeoutRef.current = setTimeout(() => {
          setIsDateVisible(false);
        }, ChatConfig.dateHighlighterVisibleMs);
      }
    },
    [],
  );

  const viewabilityConfig = useMemo(
    () => ({
      itemVisiblePercentThreshold: 10,
      minimumViewTime: 50,
    }),
    [],
  );

  const decideUserScrolling = useCallback(
    (
      contentOffset: number,
      contentSizeHeight: number,
      layoutMeasurementHeight: number,
    ) => {
      const spacerHeight = animatedBottomSpacerHeight.get();
      const contentHeight = contentSizeHeight - spacerHeight;
      const distanceFromBottom =
        contentHeight - (contentOffset + layoutMeasurementHeight);

      setIsScrollDownButtonVisible(false);

      if (scrollDownButtonVisibilityTimeoutRef.current) {
        clearTimeout(scrollDownButtonVisibilityTimeoutRef.current);
      }

      if (distanceFromBottom > ChatConfig.flatListVerticalOffset) {
        if (!isUserScrolling) setIsUserScrolling(true);

        scrollDownButtonVisibilityTimeoutRef.current = setTimeout(() => {
          setIsScrollDownButtonVisible(true);
        }, 1000);
      } else if (
        distanceFromBottom <= ChatConfig.flatListVerticalOffset &&
        isUserScrolling
      ) {
        setIsUserScrolling(false);
      }
    },
    [isUserScrolling, animatedBottomSpacerHeight],
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!initialScrollRef.current) return;

      const { layoutMeasurement, contentOffset, contentSize } =
        event.nativeEvent;

      decideUserScrolling(
        contentOffset.y,
        contentSize.height,
        layoutMeasurement.height,
      );

      const canLoadMore =
        isUserPremium && status === 'CanLoadMore' && !isLoadingMoreRef.current;

      if (contentOffset.y < ChatConfig.flatListVerticalOffset && canLoadMore) {
        handleLoadMore();
      }
    },
    [decideUserScrolling, handleLoadMore, isUserPremium, status],
  );

  const handleContentSizeChange = () => {
    if (!data.length) return;

    if (!initialScrollRef.current) {
      setTimeout(() => {
        scrollToLastMessage();
        initialScrollRef.current = true;
      }, 100);
      return;
    }

    if (!lastMessage) return;

    if (lastMessage.key !== lastMessageKeyRef.current) {
      lastMessageKeyRef.current = lastMessage.key;
      const shouldScrollToBottom =
        !isUserScrolling || (isStreaming && !isUserScrolling);

      if (shouldScrollToBottom) {
        requestAnimationFrame(() => {
          scrollToLastMessage();
        });
      }
    }
  };

  const handleScrollDownButtonPress = useCallback(() => {
    messagesRef.current?.scrollToEnd({ animated: true });
    if (scrollDownButtonVisibilityTimeoutRef.current) {
      clearTimeout(scrollDownButtonVisibilityTimeoutRef.current);
    }
    setIsScrollDownButtonVisible(false);
  }, []);

  const showDayIndicator = isDateVisible && initialScrollRef.current;

  const ListFooterComponent = useMemo(
    () => <Animated.View style={animatedBottomSpacerStyle} />,
    [animatedBottomSpacerStyle],
  );

  const ListHeaderComponent = useMemo(
    () =>
      isLoadingMoreRef.current ? (
        <ActivityIndicator className="self-center justify-self-center" />
      ) : (
        <View style={{ width: 0, height: 0 }} />
      ),
    [isLoadingMoreRef.current],
  );

  const keyExtractor = useCallback((item: UIMessage) => item?.key, []);

  return (
    <>
      <Text
        className={`backdrop-blur-xs absolute top-6 z-20 w-fit self-center ${
          showDayIndicator ? 'animate-fade-in' : 'animate-fade-out'
        } justify-self-center rounded-full bg-primary-light/90 px-3 py-1 font-poppins-semibold text-sm text-neutral-700`}
      >
        {visibleDate}
      </Text>
      <ScrollDownButton
        onPress={handleScrollDownButtonPress}
        isVisible={isScrollDownButtonVisible}
      />

      <FlatList
        ref={messagesRef}
        data={data}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={5}
        initialNumToRender={15}
        className="relative flex-1"
        contentContainerClassName="flex-col px-6 gap-4 py-4 justify-start"
        ListFooterComponent={ListFooterComponent}
        ListHeaderComponent={ListHeaderComponent}
        scrollEnabled={isScrollEnabled}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={handleViewableItemsChanged}
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        onScroll={handleScroll}
        onScrollToIndexFailed={() =>
          messagesRef.current?.scrollToEnd({ animated: true })
        }
        onContentSizeChange={handleContentSizeChange}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        onLayout={e => setViewportHeight(e.nativeEvent.layout.height)}
        onScrollBeginDrag={() => {
          isUserTouchingRef.current = true;
        }}
        onScrollEndDrag={() => {
          isUserTouchingRef.current = false;
        }}
        scrollEventThrottle={16} // 16ms = 60fps
      />
    </>
  );
}
