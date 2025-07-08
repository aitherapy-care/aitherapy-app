import {
  forwardRef,
  RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Text, TextInput, View } from 'react-native';

export type InputType = 'name' | 'email' | 'password';

type AuthTextInputProps = React.ComponentPropsWithoutRef<typeof TextInput> & {
  mustBeSameWith?: RefObject<AuthTextInputHandle>;
  fullWidth?: boolean;
  name: string;
  required?: boolean;
  type: InputType;
  lightMode?: boolean;
};

export type AuthTextInputHandle = {
  checkValidity: () => boolean;
  getValue: () => string;
  getName: () => string;
  setHasError: (value: boolean) => void;
  setErrorText: (value: string) => void;
  clean: () => void;
  focus: () => void;
  blur: () => void;
};

const emailPattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/;

const AuthTextInput = forwardRef<AuthTextInputHandle, AuthTextInputProps>(
  (
    {
      value = '',
      required,
      placeholder,
      mustBeSameWith = null,
      fullWidth = false,
      name = 'This field',
      type,
      lightMode = false,
      ...props
    },
    ref,
  ) => {
    const [inputValue, setInputValue] = useState(`${value}`);
    const [hasError, setHasError] = useState(false);
    const [errorText, setErrorText] = useState('');
    const [touched, setTouched] = useState(false);

    const inputRef = useRef<TextInput>(null);

    useImperativeHandle(ref, () => ({
      checkValidity: () => {
        setTouched(true);
        return handleValidity();
      },
      getValue: () => inputValue || '',
      getName: () => name || '',
      setHasError: (value: boolean) => setHasError(value),
      setErrorText: (value: string) => setErrorText(value),
      clean: () => {
        setInputValue('');
        setErrorText('');
        setHasError(false);
        setTouched(false);
      },
      focus: () => {
        inputRef.current?.focus();
      },
      blur: () => {
        inputRef.current?.blur();
      },
    }));

    const handleValidity = useCallback(() => {
      if (required && !inputValue) {
        setHasError(true);
        setErrorText(`${name} is required to proceed`);
        return false;
      }

      if (type === 'email' && !new RegExp(emailPattern).test(inputValue)) {
        setHasError(true);
        setErrorText(`${name} is not valid`);
        return false;
      }

      if (type === 'password') {
        if (inputValue.length < 8) {
          setHasError(true);
          setErrorText(`${name} must be at least 8 characters`);
          return false;
        }

        if (
          mustBeSameWith &&
          mustBeSameWith?.current?.getValue() !== inputValue
        ) {
          setHasError(true);
          setErrorText(`${mustBeSameWith?.current?.getName()}s do not match`);
          return false;
        }
      }

      setHasError(false);
      return true;
    }, [inputValue, mustBeSameWith, name, required, type]);

    useEffect(() => {
      if (touched) {
        handleValidity();
      }
    }, [handleValidity, touched]);

    const errorElement = hasError && (
      <Text
        className={`mt-2 max-w-xs text-sm sm:text-base ${lightMode ? 'font-poppins-semibold text-white' : 'text-red-500'} text-red-500`}
      >
        {errorText}
      </Text>
    );

    return (
      <View className={`${fullWidth ? 'w-full' : ''}`}>
        <TextInput
          accessible
          accessibilityLabel={`${name} input`}
          ref={inputRef}
          disableFullscreenUI
          placeholder={placeholder}
          className={`border-[1px] font-poppins text-base sm:text-lg ${lightMode ? 'rounded-xl bg-white/15 p-6 text-white' : 'h-14 rounded-lg bg-input-bg px-6 py-2'} ${hasError ? (lightMode ? 'border-white' : 'border-red-500') : lightMode ? 'border-white' : 'border-primary-opaque'}`}
          value={inputValue}
          onChangeText={setInputValue}
          {...props}
        />
        {errorElement}
      </View>
    );
  },
);

AuthTextInput.displayName = 'AuthTextInput';

export default AuthTextInput;
