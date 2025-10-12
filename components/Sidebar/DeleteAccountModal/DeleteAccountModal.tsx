import { Dimensions, Modal, Pressable } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUserStore } from '@store/userStore';

import ConfirmationModalContent from './ConfirmationModalContent';
import ReauthenticateModalContent from './ReauthenticateModalContent';

type DeleteAccountModalProps = {
  closeSidebar?: () => void;
};

export default function DeleteAccountModal({
  closeSidebar,
}: DeleteAccountModalProps) {
  const { deleteAccountModalStep, setDeleteAccountModalStep } = useUserStore();

  const isOpen = deleteAccountModalStep !== 'closed';

  const insets = useSafeAreaInsets();

  const handleModalCloseRequest = () => {
    setDeleteAccountModalStep('closed');
  };

  const { height: screenHeight } = Dimensions.get('screen');

  if (!isOpen) return null;

  return (
    <Modal
      transparent
      statusBarTranslucent
      visible={isOpen}
      onRequestClose={handleModalCloseRequest}
    >
      <KeyboardAvoidingView
        className="h-full w-full flex-1 items-center"
        behavior="position"
      >
        <Pressable
          className="w-screen flex-1 flex-col items-center justify-end bg-black/50"
          style={{ minHeight: screenHeight }}
          onPress={event => {
            event.target === event.currentTarget && handleModalCloseRequest();
          }}
        >
          <Animated.View className="w-screen">
            <Animated.View
              entering={SlideInDown.duration(300)}
              exiting={SlideOutDown.duration(300)}
              style={{ paddingBottom: insets.bottom + 64 }}
              className="block h-fit w-full flex-col items-start gap-4 rounded-lg bg-white px-4 pt-4"
            >
              {deleteAccountModalStep === 'reauthentication' ? (
                <ReauthenticateModalContent />
              ) : null}
              {deleteAccountModalStep === 'confirmation' ? (
                <ConfirmationModalContent />
              ) : null}
            </Animated.View>
          </Animated.View>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
