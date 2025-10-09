import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  type GestureResponderEvent,
  Image,
  ImageBackground,
  Keyboard,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type ViewToken,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useRootNavigationState } from 'expo-router';

import { useAction, useMutation } from 'convex/react';

import {
  toUIMessages,
  UIMessage,
  useThreadMessages,
} from '@convex-dev/agent/dist/react';
import bgImage from '@images/chat-bg.png';
import chatSendIcon from '@images/chat-send-icon.png';
import chatSendIconDisabled from '@images/chat-send-icon-disabled.png';
import { formatDate } from '@utils';
import { AuthContext } from 'context/authContext';

import { useNotificationStore } from '@store/notificationStore';
import { useUserStore } from '@store/userStore';

import useNotifications from '@hooks/useNotifications';

import Message from '@components/Message/Message';
import TypingIndicator from '@components/TypingIndicator/TypingIndicator';

import { ChatConfig } from './config';

import UpgradeButton from './UpgradeButton';
import { api } from '@/convex/_generated/api';

type ChatProps =
  | {
      mainChatThreadId: string;
      isFirstSession: boolean;
      isSubscriptionRequired?: boolean;
      isScrollEnabled: boolean;
      isPlayground?: never;
      isSignupRequired?: never;
      playgroundThreadId?: never;
    }
  | {
      isPlayground: boolean;
      isSignupRequired: boolean;
      isFirstSession: boolean;
      isScrollEnabled: boolean;
      playgroundThreadId: string;
      userName?: never;
      userHistory?: never;
      isSubscriptionRequired?: never;
      mainChatThreadId?: never;
    };

const FIFTEEN_MINUTES_IN_MS = 900_000;

export default function Chat({
  isPlayground,
  isSignupRequired,
  isSubscriptionRequired,
  mainChatThreadId,
  playgroundThreadId,
  isFirstSession = false,
  isScrollEnabled = true,
}: ChatProps) {
  const [inputText, setInputText] = useState('');
  const [isAitMessageLoading, setIsAitMessageLoading] = useState(true);
  const [visibleDate, setVisibleDate] = useState('');
  const [isDateVisible, setIsDateVisible] = useState(false);
  const [sessionMessageCount, setSessionMessageCount] = useState(
    ChatConfig.freemiumMessageCount,
  );

  const { routes } = useRootNavigationState();

  console.log('routes.length :>> ', routes.length);

  const isTopScreen = routes.length === 1;

  console.log('isTopScreen :>> ', isTopScreen);

  const messagesRef = useRef<FlatList>(null);
  const dateHighlighterVisibilityTimeoutRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const isUserScrollingRef = useRef(false); // used to prevent automatical scrolling when the user is scrolling
  const isUserTouchingRef = useRef(false); // used to prevent automatical scrolling when the user is touching and holding
  const lastContentLength = useRef(0);
  const isLoadingMoreRef = useRef(false);

  const userTimezoneOffset = new Date().getTimezoneOffset() / 60;

  const {
    receiveAitMessage,
    receiveAitPlaygroundMessage,
    receiveUserPlaygroundMessage,
  } = useUserStore();

  const { setNotificationsDismissedCount, notificationsDismissedCount } =
    useNotificationStore();

  const { isInitializing, showSubscribe, isUserSubscribed, nameInDb } =
    useContext(AuthContext);

  const { scheduleInactivityNotification, cancelAllScheduledNotifications } =
    useNotifications();

  const sendMessage = useMutation(api.chat.sendMessage);
  const sendPlaygroundMessage = useAction(api.chat.sendPlaygroundMessage);

  const threadConfig = useMemo(
    () => ({
      listingApi: isPlayground
        ? api.chat.listPlaygroundChatMessages
        : api.chat.listChatMessages,
      threadId: isPlayground ? playgroundThreadId : mainChatThreadId,
      initialNumItems: isPlayground
        ? ChatConfig.messageCountPerPage
        : isUserSubscribed || isFirstSession
          ? ChatConfig.messageCountPerPage
          : sessionMessageCount,
    }),
    [isPlayground, isUserSubscribed, isFirstSession],
  );

  const { isLoading, loadMore, results, status } = useThreadMessages(
    threadConfig.listingApi,
    { threadId: threadConfig.threadId },
    { initialNumItems: threadConfig.initialNumItems, stream: true },
  );

  const uiMessages = useMemo(() => toUIMessages(results), [results]);
  const lastMessage = uiMessages.at(-1);

  const scrollToBottom = (animated: boolean = false) => {
    if (!messagesRef.current) return;

    console.log('scrolling to bottom...');

    messagesRef.current?.scrollToOffset({
      animated,
      offset: Number.MAX_SAFE_INTEGER,
    });
  };

  const handleLoadMore = useCallback(async () => {
    if (
      !isUserSubscribed ||
      status !== 'CanLoadMore' ||
      isLoadingMoreRef.current
    )
      return;

    isLoadingMoreRef.current = true;

    loadMore(ChatConfig.messageCountPerPage);
    isLoadingMoreRef.current = false;
  }, [isUserSubscribed, loadMore, status]);

  useEffect(() => {
    setIsAitMessageLoading(isLoading);
  }, [isLoading]);

  // Update the query when sessionMessageCount changes for non-subscribers
  useEffect(() => {
    if (isPlayground) return;

    if (
      !isUserSubscribed &&
      sessionMessageCount > ChatConfig.freemiumMessageCount
    ) {
      loadMore(sessionMessageCount - uiMessages.length);
    }
  }, [sessionMessageCount, isPlayground, isUserSubscribed, uiMessages.length]);

  useEffect(() => {
    console.log('status :>> ', status);
    if (
      isInitializing ||
      isSignupRequired ||
      isSubscriptionRequired ||
      showSubscribe ||
      status === 'LoadingFirstPage'
    )
      return;

    const shouldSendGreetingMessage =
      !lastMessage ||
      (lastMessage.createdAt &&
        Date.now() >= lastMessage.createdAt.getTime() + FIFTEEN_MINUTES_IN_MS);

    if (!shouldSendGreetingMessage) return;

    console.log('status: ', status);
    console.log('lastMessage?.key: ', lastMessage?.key);

    if (isPlayground) {
      sendPlaygroundMessage({ threadId: threadConfig.threadId, message: '' });
    } else {
      sendMessage({
        threadId: threadConfig.threadId,
        message: '',
        userName: nameInDb,
        userTimezoneOffset,
        isFirstSession,
      });

      if (!isUserSubscribed) {
        setSessionMessageCount(prev => prev + 2);
      }
    }
    scrollToBottom();
  }, [status, lastMessage?.key]);

  useEffect(() => {
    if (!lastMessage) return;

    if (isPlayground) {
      if (lastMessage?.role === 'assistant') {
        receiveAitPlaygroundMessage(lastMessage.content);
      } else if (lastMessage?.role === 'user') {
        receiveUserPlaygroundMessage(lastMessage.content);
      }
    }

    if (lastMessage.role !== 'assistant') return;

    receiveAitMessage();

    if (
      !isLoading ||
      !uiMessages.length ||
      !messagesRef.current ||
      isUserScrollingRef.current ||
      isUserTouchingRef.current
    )
      return;

    const currentLength = lastMessage.content.length;

    // Only scroll if content is actually growing (streaming)
    if (currentLength > lastContentLength.current) {
      scrollToBottom(false);

      lastContentLength.current = currentLength;
    }
  }, [uiMessages.length]);

  useEffect(() => {
    const keyboardShownListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        if (!isUserScrollingRef.current && isScrollEnabled && isTopScreen) {
          scrollToBottom(false);
        }
      },
    );

    return () => {
      keyboardShownListener.remove();
    };
  }, []);

  const mapMessageToUI = (message: UIMessage, idx: number) => {
    if (showUnlockHistory && idx === 0)
      return (
        <View className="flex min-h-28 items-center justify-center">
          <Message
            className="opacity-5"
            key={message.key}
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

    const addDayIndicator =
      idx === 0 ||
      (uiMessages[idx - 1] &&
        message.createdAt?.toLocaleDateString() !==
          uiMessages[idx - 1].createdAt?.toLocaleDateString());

    if (!addDayIndicator) {
      return (
        <Message
          key={message.key}
          message={message}
          data-message-id={message.key}
        />
      );
    }

    const formattedDate = formatDate(new Date(message.createdAt));

    return (
      <View className="gap-2" key={`${formattedDate}-indicator-container`}>
        <Text
          key={`${formattedDate}-indicator`}
          className="backdrop-blur-xs max-w-fit self-center rounded-full bg-neutral-50 px-3 py-1 text-xs font-semibold text-neutral-700 transition-opacity duration-300 md:text-sm"
        >
          {formattedDate}
        </Text>
        <Message
          key={message.key}
          message={message}
          data-message-id={message.key}
        />
      </View>
    );
  };

  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        // Get the first (topmost) visible message
        const topMessage = viewableItems[0].item;
        const date = formatDate(new Date(topMessage.createdAt));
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

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { layoutMeasurement, contentOffset, contentSize } =
        event.nativeEvent;

      const distanceFromBottom =
        contentSize.height - (contentOffset.y + layoutMeasurement.height);

      if (distanceFromBottom > ChatConfig.flatListVerticalOffset) {
        isUserScrollingRef.current = true;
      } else {
        isUserScrollingRef.current = false;
      }

      const canLoadMore =
        isUserSubscribed &&
        status === 'CanLoadMore' &&
        isLoadingMoreRef.current;

      if (contentOffset.y < ChatConfig.flatListVerticalOffset && canLoadMore) {
        handleLoadMore();
      }
    },
    [],
  );

  const handleContentSizeChange = useCallback(() => {
    // If we're not in user-controlled scrolling mode, scroll to bottom
    if (!isUserScrollingRef.current && uiMessages.length > 0) {
      scrollToBottom(false);
    }
  }, []);

  const handleMessageSubmit = (event: GestureResponderEvent) => {
    console.log('handleMessageSubmit');
    event.preventDefault();

    if (isSendButtonDisabled) return;

    cancelAllScheduledNotifications();
    setNotificationsDismissedCount(0);
    setInputText('');

    if (isPlayground) {
      sendPlaygroundMessage({
        threadId: threadConfig.threadId,
        message: inputText,
      });
    } else {
      sendMessage({
        message: inputText,
        threadId: threadConfig.threadId,
        userName: nameInDb,
        userTimezoneOffset,
      });
    }

    if (notificationsDismissedCount < 3) {
      scheduleInactivityNotification(
        3,
        "Remember, I'm always here when you need to talk.",
      );
      scheduleInactivityNotification(
        5,
        "Haven't checked in for a while. Let's chat whenever you're ready.",
      );
      scheduleInactivityNotification(
        15,
        "It's been a while. If you ever need to talk, I'm just one tap away.",
      );
    }

    setTimeout(() => scrollToBottom(true), 100);
  };

  const isSendButtonDisabled =
    isLoading || !inputText.trim().length || isSignupRequired;

  const showUnlockHistory =
    !isPlayground &&
    !isUserSubscribed &&
    !isFirstSession &&
    uiMessages.length > ChatConfig.freemiumMessageCount - 1;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className="flex w-full flex-1 items-center py-8"
    >
      <ImageBackground
        resizeMode="cover"
        className="flex w-full flex-1 flex-col"
        source={bgImage}
      >
        {isDateVisible ? (
          <Animated.Text
            entering={FadeIn.duration(300)}
            exiting={FadeOut.duration(300)}
            className="backdrop-blur-xs absolute top-20 z-20 w-fit self-center justify-self-center rounded-full bg-primary-light/90 px-3 py-1 text-sm text-neutral-700 transition-opacity duration-300"
          >
            {visibleDate}
          </Animated.Text>
        ) : null}
        <KeyboardAvoidingView
          className="grow-[1]"
          behavior="padding"
          keyboardVerticalOffset={96}
        >
          <FlatList
            className="flex-1 py-2"
            contentContainerClassName="flex-col px-6 gap-4 min-h-full py-8 justify-end"
            data={uiMessages}
            scrollEnabled={isScrollEnabled}
            renderItem={({ index, item }) => mapMessageToUI(item, index)}
            keyExtractor={item => item.key}
            viewabilityConfig={viewabilityConfig}
            onViewableItemsChanged={handleViewableItemsChanged}
            ref={messagesRef}
            onScroll={handleScroll}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={handleContentSizeChange}
            onTouchStart={() => {
              isUserTouchingRef.current = true;
            }}
            onTouchEnd={() => {
              isUserTouchingRef.current = false;

              // Small delay to prevent immediate scroll after touch
              setTimeout(() => {
                if (
                  !isUserScrollingRef.current &&
                  uiMessages.length > 0 &&
                  isLoading
                ) {
                  scrollToBottom(false);
                }
              }, 100);
            }}
          />
          {isAitMessageLoading ? <TypingIndicator /> : null}
          <View
            className={`mx-6 my-1 flex h-auto flex-row items-center ${isSubscriptionRequired ? 'justify-center' : 'justify-start'} gap-4`}
          >
            {!isSubscriptionRequired ? (
              <>
                <TextInput
                  className="h-auto max-h-32 flex-1 rounded-xl border-[1px] border-slate-400 bg-white px-4 py-2 pb-2 text-base focus:border-primary sm:text-lg"
                  placeholder="Message aitherapy..."
                  placeholderTextColor="#706E81"
                  multiline
                  disableFullscreenUI
                  textAlignVertical="top"
                  editable={
                    !isLoading && !isSignupRequired && !isSubscriptionRequired
                  }
                  value={inputText}
                  onChange={e => {
                    setInputText(e.nativeEvent.text);
                  }}
                />
                <TouchableOpacity
                  className="flex h-12 w-12 items-center justify-center self-end rounded-full bg-white pl-1 shadow-sm shadow-slate-200"
                  disabled={isSendButtonDisabled}
                  onPress={handleMessageSubmit}
                >
                  <Image
                    source={
                      isSendButtonDisabled ? chatSendIconDisabled : chatSendIcon
                    }
                    className="h-6 w-6"
                  />
                </TouchableOpacity>
              </>
            ) : (
              <UpgradeButton />
            )}
          </View>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}
