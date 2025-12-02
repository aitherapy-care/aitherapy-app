/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  type GestureResponderEvent,
  Image,
  ImageBackground,
  Keyboard,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type ViewToken,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Link, useRootNavigationState } from 'expo-router';

import { useMutation } from 'convex/react';

import { useAuth } from '@context/authContext';
import {
  optimisticallySendMessage,
  toUIMessages,
  type UIMessage,
  useThreadMessages,
} from '@convex-dev/agent/react';
import bgImage from '@images/chat-bg.png';
import chatSendIcon from '@images/chat-send-icon.png';
import chatSendIconDisabled from '@images/chat-send-icon-disabled.png';
import { formatDate } from '@utils';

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
      isSubscriptionRequired?: boolean;
      isScrollEnabled: boolean;
      hasFreePremiumDays: boolean;
      isPlayground?: never;
      isSignupRequired?: never;
      playgroundThreadId?: never;
    }
  | {
      isPlayground: boolean;
      isSignupRequired: boolean;
      isScrollEnabled: boolean;
      hasFreePremiumDays?: never;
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
  isScrollEnabled = true,
  hasFreePremiumDays = false,
}: ChatProps) {
  const [inputText, setInputText] = useState('');
  const [isAitMessageLoading, setIsAitMessageLoading] = useState(true);
  const [visibleDate, setVisibleDate] = useState('');
  const [isDateVisible, setIsDateVisible] = useState(false);
  const [sessionMessageCount, setSessionMessageCount] = useState(
    ChatConfig.freemiumMessageCount,
  );

  const { routes } = useRootNavigationState();
  const isTopScreen = routes.length === 1;

  const messagesRef = useRef<FlatList>(null);
  const dateHighlighterVisibilityTimeoutRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const isInitialLoadRef = useRef(true);
  const isUserScrollingRef = useRef(false); // used to prevent automatical scrolling when the user is scrolling
  const isUserTouchingRef = useRef(false); // used to prevent automatical scrolling when the user is touching and holding
  const lastContentLength = useRef(0);
  const isLoadingMoreRef = useRef(false);

  const {
    aitPlaygroundMessages,
    authenticatedSessionCount,
    userPlaygroundMessages,
    receiveAitPlaygroundMessage,
    receiveUserPlaygroundMessage,
  } = useUserStore();

  const isFirstSession = authenticatedSessionCount === 0;

  const { setNotificationsDismissedCount, notificationsDismissedCount } =
    useNotificationStore();

  const { isInitializing, isUserPremium } = useAuth();

  const hasPremiumAccess = isUserPremium || hasFreePremiumDays;

  const { scheduleInactivityNotification, cancelAllScheduledNotifications } =
    useNotifications();

  const sendMessage = useMutation(api.v2.chat.sendMessage).withOptimisticUpdate(
    (store, args) => {
      optimisticallySendMessage(api.v2.chat.listChatMessages)(store, {
        threadId: args.threadId,
        prompt: args.message,
      });
    },
  );

  const sendPlaygroundMessage = useMutation(
    api.v2.chat.sendPlaygroundMessage,
  ).withOptimisticUpdate((store, args) => {
    optimisticallySendMessage(api.v2.chat.listPlaygroundChatMessages)(store, {
      threadId: args.threadId,
      prompt: args.message,
    });
  });

  const threadConfig = useMemo(
    () => ({
      listingApi: isPlayground
        ? api.v2.chat.listPlaygroundChatMessages
        : api.v2.chat.listChatMessages,
      threadId: isPlayground ? playgroundThreadId : mainChatThreadId,
      initialNumItems: isPlayground
        ? ChatConfig.messageCountPerPage
        : hasPremiumAccess || isFirstSession
          ? ChatConfig.messageCountPerPage
          : sessionMessageCount,
    }),
    [
      isPlayground,
      playgroundThreadId,
      mainChatThreadId,
      hasPremiumAccess,
      isFirstSession,
      sessionMessageCount,
    ],
  );

  const { isLoading, loadMore, results, status } = useThreadMessages(
    threadConfig.listingApi,
    { threadId: threadConfig.threadId },
    { initialNumItems: threadConfig.initialNumItems, stream: true },
  );

  const uiMessages = toUIMessages(results);
  const reversed = uiMessages.toReversed();
  const lastMessage = uiMessages.at(-1);

  const scrollToBottom = (animated: boolean = false) => {
    if (!messagesRef.current) return;

    messagesRef.current.scrollToOffset({
      offset: 0,
      animated,
    });
  };

  const handleLoadMore = useCallback(async () => {
    if (
      !hasPremiumAccess ||
      status !== 'CanLoadMore' ||
      isLoadingMoreRef.current
    )
      return;

    isLoadingMoreRef.current = true;

    loadMore(ChatConfig.messageCountPerPage);
    isLoadingMoreRef.current = false;
  }, [hasPremiumAccess, loadMore, status]);

  useEffect(() => {
    setIsAitMessageLoading(isLoading);
  }, [isLoading]);

  // Update the query when sessionMessageCount changes for non-subscribers
  useEffect(() => {
    if (isPlayground) return;

    if (
      !hasPremiumAccess &&
      sessionMessageCount >= ChatConfig.freemiumMessageCount
    ) {
      loadMore(sessionMessageCount - uiMessages.length);
    }
  }, [sessionMessageCount, isPlayground, hasPremiumAccess, uiMessages.length]);

  const canSendMessage =
    !isInitializing &&
    !isSignupRequired &&
    !isSubscriptionRequired &&
    isScrollEnabled;

  useEffect(() => {
    if (
      !canSendMessage ||
      status === 'LoadingFirstPage' ||
      !isInitialLoadRef.current
    )
      return;

    const shouldSendGreetingMessage =
      !lastMessage ||
      (lastMessage._creationTime &&
        Date.now() >=
          new Date(lastMessage._creationTime).getTime() +
            FIFTEEN_MINUTES_IN_MS);

    if (!shouldSendGreetingMessage) return;

    if (isPlayground) {
      sendPlaygroundMessage({ threadId: threadConfig.threadId, message: '' });
    } else {
      sendMessage({
        threadId: threadConfig.threadId,
        message: '',
        isFirstSession,
      });
    }
    scrollToBottom();
    isInitialLoadRef.current = false;
  }, [status, lastMessage]);

  useEffect(() => {
    if (!lastMessage) return;

    if (
      isPlayground &&
      uiMessages.length >
        aitPlaygroundMessages.length + userPlaygroundMessages.length
    ) {
      if (lastMessage?.role === 'assistant') {
        receiveAitPlaygroundMessage(lastMessage.key);
      } else if (lastMessage?.role === 'user') {
        receiveUserPlaygroundMessage(lastMessage.key);
      }
    }

    if (lastMessage.role !== 'assistant') return;

    if (
      !isLoading ||
      !uiMessages.length ||
      !messagesRef.current ||
      isUserScrollingRef.current ||
      isUserTouchingRef.current
    )
      return;

    const currentLength = lastMessage.text.length;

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

    const keyboardWillShowListener = Keyboard.addListener(
      'keyboardWillShow',
      () => {
        if (!isUserScrollingRef.current && isScrollEnabled && isTopScreen) {
          scrollToBottom(false);
        }
      },
    );

    return () => {
      keyboardShownListener.remove();
      keyboardWillShowListener.remove();
    };
  }, []);

  const mapMessageToUI = (message: UIMessage, idx: number) => {
    // since the flatlist is inverted, last message is at index 0 and the first message is at the last index
    const isFirstMessage = idx === uiMessages.length - 1;
    const prevMessage = reversed[idx + 1] ?? null;

    if (showUnlockHistory) {
      if (isFirstMessage) {
        return (
          <View className="flex items-center justify-center">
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
      }
    }

    const addDayIndicator =
      isFirstMessage ||
      (prevMessage &&
        new Date(message._creationTime).toLocaleDateString() !==
          new Date(prevMessage._creationTime).toLocaleDateString());

    if (!addDayIndicator) {
      return (
        <Message
          key={message.key}
          message={message}
          data-message-id={message.key}
          {...(idx === 0
            ? {
                className:
                  message.status === 'pending' ? 'animate-slide-up' : '',
              }
            : {})}
        />
      );
    }

    const formattedDate = formatDate(new Date(message._creationTime));

    return (
      <View className="gap-2" key={`${formattedDate}-indicator-container`}>
        <Text
          key={`${formattedDate}-indicator`}
          className="backdrop-blur-xs max-w-fit self-center rounded-full bg-neutral-50 px-3 py-1 font-poppins-semibold text-sm text-neutral-700 transition-opacity duration-300 sm:text-sm"
        >
          {formattedDate}
        </Text>
        <Message
          key={message.key}
          message={message}
          data-message-id={message.key}
          {...(idx === 0
            ? {
                className:
                  message.status === 'pending' ? 'animate-slide-up' : '',
              }
            : {})}
        />
      </View>
    );
  };

  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        // Get the first (topmost) visible message
        const topMessage = viewableItems[viewableItems.length - 1].item;
        const date = formatDate(new Date(topMessage._creationTime));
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

      const distanceFromTop =
        contentSize.height - (contentOffset.y + layoutMeasurement.height);

      if (contentOffset.y > ChatConfig.flatListVerticalOffset) {
        isUserScrollingRef.current = true;
      } else {
        isUserScrollingRef.current = false;
      }

      const canLoadMore =
        hasPremiumAccess &&
        status === 'CanLoadMore' &&
        !isLoadingMoreRef.current;

      if (distanceFromTop < ChatConfig.flatListVerticalOffset && canLoadMore) {
        handleLoadMore();
      }
    },
    [handleLoadMore, hasPremiumAccess, status],
  );

  const handleContentSizeChange = useCallback(() => {
    // If we're not in user-controlled scrolling mode, scroll to bottom
    if (
      !isUserScrollingRef.current &&
      !isUserTouchingRef.current &&
      uiMessages.length > 0
    ) {
      scrollToBottom(false);
    }
  }, []);

  const handleMessageSubmit = (event: GestureResponderEvent) => {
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
      if (!hasPremiumAccess) {
        setSessionMessageCount(prev => prev + 2);
      }

      sendMessage({
        message: inputText,
        threadId: threadConfig.threadId,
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
    !hasPremiumAccess &&
    !isFirstSession &&
    reversed.length >= ChatConfig.freemiumMessageCount - 1;

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      className="flex w-full flex-1 items-center pb-1 pt-8"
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
            className="backdrop-blur-xs absolute top-12 z-20 w-fit self-center justify-self-center rounded-full bg-primary-light/90 px-3 py-1 font-poppins-semibold text-sm text-neutral-700"
          >
            {visibleDate}
          </Animated.Text>
        ) : null}
        <KeyboardAvoidingView
          className="grow-[1]"
          behavior={
            Platform.OS === 'ios' ? 'padding' : 'translate-with-padding'
          }
          keyboardVerticalOffset={Platform.OS === 'ios' ? 96 : 64}
          enabled={isScrollEnabled}
        >
          <FlatList
            className="flex-1"
            contentContainerClassName="flex-col px-6 gap-4 min-h-full py-4 justify-start"
            ListFooterComponent={() => <View className="h-px" />}
            data={reversed}
            inverted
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
                  reversed.length > 0 &&
                  isLoading
                ) {
                  scrollToBottom(false);
                }
              }, 100);
            }}
          />
          {lastMessage?.status === 'pending' ||
          lastMessage?.status === 'streaming' ? (
            <TypingIndicator />
          ) : null}
          <View
            className={`mx-6 my-1 flex h-auto flex-row items-center ${isSubscriptionRequired ? 'justify-center' : 'justify-start'} gap-4`}
          >
            {!isSubscriptionRequired ? (
              <>
                <TextInput
                  className="h-auto max-h-32 min-h-12 flex-1 rounded-xl border border-slate-400 bg-white px-4 py-2 text-lg focus:border-primary"
                  placeholder="Message Aitherapy..."
                  placeholderTextColor="#706E81"
                  multiline
                  disableFullscreenUI
                  textAlignVertical="center"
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
        {!isSubscriptionRequired ? (
          <View className="mb-1 mt-2 shrink">
            <Text
              className={`mx-6 text-pretty text-center font-poppins text-[9px] leading-3 ${isFirstSession ? 'text-slate-500' : 'text-slate-400'} sm:text-sm`}
            >
              Aitherapy uses{' '}
              <Link
                href="https://www.aitherapy.care/how-aitherapy-works"
                className="underline"
              >
                CBT techniques
              </Link>{' '}
              to help you manage thoughts and emotions. Your chats are private
              and protected with{' '}
              <Link
                href="https://www.aitherapy.care/data-privacy"
                className="underline"
              >
                HIPAA safeguards
              </Link>
              .
            </Text>
          </View>
        ) : null}
      </ImageBackground>
    </SafeAreaView>
  );
}
