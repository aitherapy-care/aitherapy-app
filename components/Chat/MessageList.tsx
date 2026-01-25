import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  Text,
  View,
  type ViewToken,
} from 'react-native';
import { KeyboardEvents } from 'react-native-keyboard-controller';
import Animated, {
  FadeIn,
  FadeOut,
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

function ScrollDownButton({ onPress, isVisible }: ScrollDownButtonProps) {
  return (
    <Pressable
      className={`absolute bottom-32 left-[50%] z-30 -translate-x-[50%] rounded-full bg-primary/80 p-4 transition-all ${isVisible ? 'animate-fade-in' : 'animate-fade-out'}`}
      onPress={onPress}
    >
      <ArrowDown size={20} color="#fff" />
    </Pressable>
  );
}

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
  const lastMessageKeyRef = useRef<string>(null);

  // behavior tracking
  const dateHighlighterVisibilityTimeoutRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const scrollDownButtonVisibilityTimeoutRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const isLoadingMoreRef = useRef(false);
  const isUserTouchingRef = useRef(false);
  const initialScrollRef = useRef(false);

  const animatedBottomSpacerHeight = useSharedValue(0);

  const animatedBottomSpacerStyle = useAnimatedStyle(() => ({
    height: animatedBottomSpacerHeight.value,
    width: 1, // non-zero width to force layout engine to calculate this
  }));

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

  const mapMessageToUI = useCallback(
    ({ index, item: message }: { item: UIMessage; index: number }) => {
      const isPendingUserMessage =
        message.role === 'user' && message.status !== 'success';
      const isEmptyUserMessage =
        message.role === 'user' && !message.text.length;

      if (isPendingUserMessage || isEmptyUserMessage) {
        return <View style={{ width: 0, height: 0 }} />;
      }

      const isFirstMessage = index === 0;
      const isLastMessage = index === data.length - 1;
      const prevMessage = data[index - 1] ?? null;

      if (showUnlockHistory && isFirstMessage) {
        return (
          <View
            key={message.key}
            className="flex items-center justify-center"
            onLayout={
              isLastMessage
                ? e => setLastMessageHeight(e.nativeEvent.layout.height)
                : undefined
            }
          >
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

      const addDayIndicator =
        isFirstMessage ||
        (prevMessage &&
          new Date(message._creationTime).toLocaleDateString() !==
            new Date(prevMessage._creationTime).toLocaleDateString());

      if (!addDayIndicator) {
        return (
          <View
            key={message.key}
            {...(isLastMessage
              ? {
                  onLayout: e =>
                    setLastMessageHeight(e.nativeEvent.layout.height),
                }
              : {})}
          >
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
        <View
          key={message.key}
          className="gap-2"
          {...(isLastMessage
            ? {
                onLayout: e =>
                  setLastMessageHeight(e.nativeEvent.layout.height),
              }
            : {})}
        >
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
    [showUnlockHistory, data],
  );

  const scrollToLastMessage = useCallback(() => {
    if (!messagesRef.current || !data.length || !data[data.length - 1]) return;

    messagesRef.current.scrollToIndex({
      animated: true,
      index: data.length - 1,
      viewPosition: 0,
      viewOffset: 16,
    });
  }, [data]);

  const handleKeyboardWillOpen = useCallback(() => {
    if (isUserScrolling) return;

    scrollToLastMessage();
  }, [isUserScrolling, scrollToLastMessage]);

  useEffect(() => {
    const keyboardWillShowListener = KeyboardEvents.addListener(
      'keyboardWillShow',
      handleKeyboardWillOpen,
    );

    return () => {
      keyboardWillShowListener.remove();
    };
  }, [handleKeyboardWillOpen, scrollToLastMessage]);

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
  }, [isStreaming, lastMessageHeight, lastMessage?.role]);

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
  }, [data.length]);

  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        const bottomMessage = viewableItems[viewableItems.length - 1].item;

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

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 10,
    minimumViewTime: 50,
  }).current;

  const decideUserScrolling = ({
    screenSize,
    scrollHeight,
    scrollPosition,
  }: {
    scrollHeight: number;
    scrollPosition: number;
    screenSize: number;
  }) => {
    const spacerHeight = animatedBottomSpacerHeight.get();

    const contentHeight = scrollHeight - spacerHeight;

    const distanceFromBottom = contentHeight - (scrollPosition + screenSize);

    setIsScrollDownButtonVisible(false);

    if (scrollDownButtonVisibilityTimeoutRef.current) {
      clearTimeout(scrollDownButtonVisibilityTimeoutRef.current);
    }

    if (distanceFromBottom > ChatConfig.flatListVerticalOffset) {
      if (!isUserScrolling) {
        setIsUserScrolling(true);
      }

      scrollDownButtonVisibilityTimeoutRef.current = setTimeout(() => {
        setIsScrollDownButtonVisible(true);
      }, 1000);
    } else if (
      distanceFromBottom <= ChatConfig.flatListVerticalOffset &&
      isUserScrolling
    ) {
      setIsUserScrolling(false);
    }
  };

  console.log('isScrollDownButtonVisible :>> ', isScrollDownButtonVisible);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    decideUserScrolling({
      screenSize: layoutMeasurement.height,
      scrollHeight: contentSize.height,
      scrollPosition: contentOffset.y,
    });

    const canLoadMore =
      isUserPremium && status === 'CanLoadMore' && !isLoadingMoreRef.current;

    if (contentOffset.y < ChatConfig.flatListVerticalOffset && canLoadMore) {
      handleLoadMore();
    }
  };

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    decideUserScrolling({
      screenSize: layoutMeasurement.height,
      scrollHeight: contentSize.height,
      scrollPosition: contentOffset.y,
    });
  };

  const handleContentSizeChange = () => {
    if (!data.length) return;

    if (!initialScrollRef.current) {
      setTimeout(() => {
        scrollToLastMessage();
        initialScrollRef.current = true;
      }, 150);
      return;
    }

    if (!lastMessage) return;

    const isNewMessage = lastMessage?.key !== lastMessageKeyRef.current;

    lastMessageKeyRef.current = lastMessage.key;

    const shouldScrollToBottom =
      (isNewMessage && !isUserScrolling) || (isStreaming && !isUserScrolling);

    if (shouldScrollToBottom) {
      requestAnimationFrame(() => {
        scrollToLastMessage();
      });
    }
  };

  const handleScrollDownButtonPress = useCallback(() => {
    if (!messagesRef.current) return;

    messagesRef.current.scrollToEnd({ animated: true });
    if (scrollDownButtonVisibilityTimeoutRef.current) {
      clearTimeout(scrollDownButtonVisibilityTimeoutRef.current);
    }
    setIsScrollDownButtonVisible(false);
  }, []);

  const showDayIndicator = isDateVisible && initialScrollRef.current;

  return (
    <>
      <Text
        className={`backdrop-blur-xs absolute top-6 z-20 w-fit self-center ${showDayIndicator ? 'animate-fade-in' : 'animate-fade-out'} justify-self-center rounded-full bg-primary-light/90 px-3 py-1 font-poppins-semibold text-sm text-neutral-700`}
      >
        {visibleDate}
      </Text>
      <ScrollDownButton
        onPress={handleScrollDownButtonPress}
        isVisible={isScrollDownButtonVisible}
      />

      <FlatList
        className="relative flex-1"
        contentContainerClassName="flex-col px-6 gap-4 py-4 justify-start"
        ListFooterComponent={
          <Animated.View style={animatedBottomSpacerStyle} />
        }
        ListHeaderComponent={
          isLoadingMoreRef.current ? (
            <ActivityIndicator className="self-center justify-self-center" />
          ) : (
            <View style={{ width: 0, height: 0 }} />
          )
        }
        data={data}
        scrollEnabled={isScrollEnabled}
        renderItem={mapMessageToUI}
        keyExtractor={item => item?.key}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={handleViewableItemsChanged}
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        ref={messagesRef}
        onScroll={handleScroll}
        onScrollToIndexFailed={() => {
          messagesRef.current?.scrollToEnd({ animated: true });
        }}
        onContentSizeChange={handleContentSizeChange}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        onLayout={e => {
          setViewportHeight(e.nativeEvent.layout.height);
        }}
        onScrollBeginDrag={() => {
          isUserTouchingRef.current = true;
        }}
        onScrollEndDrag={() => {
          isUserTouchingRef.current = false;
        }}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
      />
    </>
  );
}
