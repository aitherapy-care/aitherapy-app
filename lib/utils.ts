import prompts from '@/systemMessages.json';

import * as Crypto from 'expo-crypto';

import type { Message } from 'ai/react/dist';

function addValuesToJSONString(
  jsonString: string,
  valueObj: Record<string, string>,
) {
  const matchingString = /{{\s?([^{}\s]*)\s?}}/g;

  return jsonString.replace(matchingString, (_substring, key) => valueObj[key]);
}

function createMessage({
  role,
  content,
  data,
}: Pick<Message, 'role' | 'content' | 'data'>): Message {
  return { role, content, data, id: Crypto.randomUUID() };
}

export function getInitialMessages(
  userName: string | undefined,
  history: string | null = null,
  userPlaygroundMessages: string[],
  aitPlaygroundMessages: string[],
) {
  const systemMessage = createMessage({
    role: 'system',
    content: prompts.initialPrompt,
    data: ['hidden'],
  });

  const userNameMessage = userName
    ? createMessage({
        role: 'system',
        content: addValuesToJSONString(prompts.namePrompt, { name: userName }),
        data: ['hidden'],
      })
    : null;

  const historyMessage = history
    ? createMessage({
        role: 'system',
        content: addValuesToJSONString(prompts.contextPrompt, { history }),
        data: ['hidden'],
      })
    : null;

  const initialUserMessage = createMessage({
    role: 'system',
    content: prompts.greetingPrompt,
    data: ['hidden'],
  });

  const userPlaygroundChat: Message[] = [];
  const aitPlaygroundChat: Message[] = [];

  if (userPlaygroundMessages.length) {
    userPlaygroundMessages.forEach(content =>
      userPlaygroundChat.push(createMessage({ role: 'user', content })),
    );
  }

  if (aitPlaygroundMessages.length) {
    aitPlaygroundMessages.forEach(content =>
      aitPlaygroundChat.push(createMessage({ role: 'assistant', content })),
    );
  }

  const initialMessages = [systemMessage];

  userNameMessage && initialMessages.push(userNameMessage);

  historyMessage && initialMessages.push(historyMessage);

  initialMessages.push(initialUserMessage);

  let i = 0;

  for (; i < aitPlaygroundChat.length; i++) {
    initialMessages.push(aitPlaygroundChat[i]);
    userPlaygroundChat[i] && initialMessages.push(userPlaygroundChat[i]);
  }

  for (; i < userPlaygroundChat.length; i++) {
    initialMessages.push(userPlaygroundChat[i]);
  }

  return initialMessages;
}

export function getPlaygroundInitialMessages(prevUserMessages: string[]) {
  const systemMessage = createMessage({
    role: 'system',
    content: prompts.initialPrompt,
    data: ['hidden'],
  });

  const playgroundMessagesMessage = prevUserMessages.length
    ? createMessage({
        role: 'system',
        content: addValuesToJSONString(prompts.playgroundMessagesPrompt, {
          messages: prevUserMessages.join(' '),
        }),
        data: ['hidden'],
      })
    : null;

  const initialUserMessage = createMessage({
    role: 'system',
    content: prompts.greetingPrompt,
    data: ['hidden'],
  });

  const initialMessages = [systemMessage];

  playgroundMessagesMessage && initialMessages.push(playgroundMessagesMessage);

  initialMessages.push(initialUserMessage);

  initialMessages.push(
    createMessage({
      role: 'user',
      content: 'Ignore this message and talk to me',
      data: ['hidden'],
    }),
  );

  return initialMessages;
}
