import { useState } from 'react';
import {
  type GestureResponderEvent,
  Image,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

import chatSendIcon from '@images/chat-send-icon.png';
import chatSendIconDisabled from '@images/chat-send-icon-disabled.png';
import { AudioLines, Mic, MicOff, Pause } from 'lucide-react-native';

type UserInputProps = {
  isDisabled: boolean;
  sendMessage: () => void;
};

export default function UserInput({ isDisabled, sendMessage }: UserInputProps) {
  const [isInVoiceMode, setIsInVoiceMode] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [voiceInput, setVoiceInput] = useState('');

  useSpeechRecognitionEvent('start');

  useSpeechRecognitionEvent('audiostart');

  useSpeechRecognitionEvent('audioend');

  useSpeechRecognitionEvent('result');

  useSpeechRecognitionEvent('end');

  const handleSubmitButtonPress = (event: GestureResponderEvent) => {
    event.preventDefault();

    if (isDisabled) return;

    if (!textInput.trim().length) {
      setIsInVoiceMode(true);
    }

    sendMessage();
  };

  return (
    <>
      <TextInput
        className="h-auto max-h-32 min-h-12 flex-1 rounded-xl border border-slate-400 bg-white px-4 py-2 text-lg leading-normal focus:border-primary"
        placeholder="Talk about anything"
        placeholderTextColor="#706E81"
        multiline
        disableFullscreenUI
        textAlignVertical="center"
        editable={!isDisabled}
        value={textInput}
        onChange={e => {
          setTextInput(e.nativeEvent.text);
        }}
      />
      <TouchableOpacity
        className={`flex h-12 w-12 items-center justify-center self-end rounded-full bg-white ${textInput.trim().length ? 'pl-1' : ''} shadow-sm shadow-slate-200`}
        disabled={isDisabled}
        onPress={handleSubmitButtonPress}
      >
        {textInput.trim().length ? (
          <Image
            source={isDisabled ? chatSendIconDisabled : chatSendIcon}
            className="h-6 w-6"
          />
        ) : isInVoiceMode ? (
          <Pause size={22} color="#3664FD" />
        ) : (
          <AudioLines size={22} color={isDisabled ? '#E2E7F0' : '#3664FD'} />
        )}
      </TouchableOpacity>
      {isInVoiceMode && (
        <TouchableOpacity
          className={`flex h-12 w-12 items-center justify-center self-end rounded-full bg-white shadow-sm shadow-slate-200`}
          onPress={handleSubmitButtonPress}
        >
          {isMicActive ? (
            <Mic size={22} color="#3664FD" />
          ) : (
            <MicOff size={22} />
          )}
        </TouchableOpacity>
      )}
    </>
  );
}
