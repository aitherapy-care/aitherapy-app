/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  type GestureResponderEvent,
  Image,
  ImageBackground,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Link } from 'expo-router';

import { useMutation } from 'convex/react';

import { useAuth } from '@context/authContext';
import {
  optimisticallySendMessage,
  toUIMessages,
  useThreadMessages,
} from '@convex-dev/agent/react';
import bgImage from '@images/chat-bg.png';
import chatSendIcon from '@images/chat-send-icon.png';
import chatSendIconDisabled from '@images/chat-send-icon-disabled.png';

import { useNotificationStore } from '@store/notificationStore';
import { useUserStore } from '@store/userStore';

import useNotifications from '@hooks/useNotifications';

import { ChatConfig } from './config';

import MessageList from './MessageList';
import UpgradeButton from './UpgradeButton';
import { api } from '@/convex/_generated/api';

type ChatProps =
  | {
      mainChatThreadId: string;
      isSubscriptionRequired?: boolean;
      isScrollEnabled: boolean;
      isPlayground?: never;
      isSignupRequired?: never;
      playgroundThreadId?: never;
    }
  | {
      isPlayground: boolean;
      isSignupRequired: boolean;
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
  isScrollEnabled = true,
}: ChatProps) {
  const [inputText, setInputText] = useState('');
  const [sessionMessageCount, setSessionMessageCount] = useState(
    ChatConfig.freemiumMessageCount,
  );

  const isInitialLoadRef = useRef(true);

  const { authenticatedSessionCount } = useUserStore();

  const isFirstSession = authenticatedSessionCount === 0;

  const { setNotificationsDismissedCount, notificationsDismissedCount } =
    useNotificationStore();

  const { isInitializing, isUserPremium } = useAuth();

  const { scheduleInactivityNotification, cancelAllScheduledNotifications } =
    useNotifications();

  const sendMessageMutation =
    Platform.OS === 'ios' ? api.ios.chat.sendMessage : api.v4.chat.sendMessage;
  const sendPlaygroundMessageMutation =
    Platform.OS === 'ios'
      ? api.ios.chat.sendPlaygroundMessage
      : api.v4.chat.sendPlaygroundMessage;
  const listChatMessagesQuery =
    Platform.OS === 'ios'
      ? api.ios.chat.listChatMessages
      : api.v4.chat.listChatMessages;
  const listPlaygroundMessagesQuery =
    Platform.OS === 'ios'
      ? api.ios.chat.listPlaygroundChatMessages
      : api.v4.chat.listPlaygroundChatMessages;

  const sendMessage = useMutation(sendMessageMutation).withOptimisticUpdate(
    (store, args) => {
      optimisticallySendMessage(listChatMessagesQuery)(store, {
        threadId: args.threadId,
        prompt: args.message,
      });
    },
  );

  const sendPlaygroundMessage = useMutation(
    sendPlaygroundMessageMutation,
  ).withOptimisticUpdate((store, args) => {
    optimisticallySendMessage(listPlaygroundMessagesQuery)(store, {
      threadId: args.threadId,
      prompt: args.message,
    });
  });

  const threadConfig = useMemo(
    () => ({
      listingApi: isPlayground
        ? listPlaygroundMessagesQuery
        : listChatMessagesQuery,
      threadId: isPlayground ? playgroundThreadId : mainChatThreadId,
      initialNumItems: isPlayground
        ? ChatConfig.messageCountPerPage
        : isUserPremium || isFirstSession
          ? ChatConfig.messageCountPerPage
          : sessionMessageCount,
    }),
    [
      isPlayground,
      playgroundThreadId,
      mainChatThreadId,
      isUserPremium,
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
  const lastMessage = uiMessages.at(-1);

  // Update the query when sessionMessageCount changes for non-subscribers
  useEffect(() => {
    if (isPlayground) return;

    if (
      !isUserPremium &&
      sessionMessageCount >= ChatConfig.freemiumMessageCount
    ) {
      loadMore(sessionMessageCount - uiMessages.length);
    }
  }, [sessionMessageCount, isPlayground, isUserPremium, uiMessages.length]);

  const canSendMessage =
    !isInitializing &&
    !isSignupRequired &&
    !isSubscriptionRequired &&
    isScrollEnabled;

  useEffect(() => {
    if (
      !canSendMessage ||
      status === 'LoadingFirstPage' ||
      !isInitialLoadRef.current ||
      (!!lastMessage && lastMessage.status !== 'success')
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

    isInitialLoadRef.current = false;
  }, [status, lastMessage]);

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
      if (!isUserPremium) {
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
  };

  const isSendButtonDisabled =
    isLoading ||
    !inputText.trim().length ||
    isSignupRequired ||
    lastMessage?.status === 'pending' ||
    lastMessage?.status === 'streaming';

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      className="flex w-full flex-1 flex-col items-center justify-start pb-1"
    >
      <ImageBackground
        resizeMode="cover"
        className="flex h-full w-full flex-1 flex-col"
        source={bgImage}
      >
        <KeyboardAvoidingView
          className="grow-[1]"
          behavior="padding"
          keyboardVerticalOffset={96}
          enabled={isScrollEnabled}
        >
          <MessageList
            data={uiMessages}
            isFirstSession={isFirstSession}
            isLoading={isLoading}
            isPlayground={!!isPlayground}
            isScrollEnabled={isScrollEnabled}
            isUserPremium={isUserPremium}
            loadMore={loadMore}
            status={status}
          />
          <View
            className={`mx-2 my-1 flex h-auto flex-row items-center ${isSubscriptionRequired ? 'justify-center' : 'justify-start'} gap-2`}
          >
            {!isSubscriptionRequired ? (
              <>
                <TextInput
                  className="h-auto max-h-32 min-h-12 flex-1 rounded-xl border border-slate-400 bg-white px-4 py-2 text-lg leading-normal focus:border-primary"
                  placeholder="Talk about anything"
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
              Your chats with Faye are private and protected with{' '}
              <Link
                href="https://www.talktofayeai.com/data-privacy"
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
