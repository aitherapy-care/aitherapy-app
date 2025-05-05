import { View } from 'react-native';

type RadioButtonProps = {
  selected: boolean;
};

export default function RadioButton({ selected }: RadioButtonProps) {
  return (
    <View className="h-6 w-6 items-center justify-center rounded-xl border-2 border-black">
      {selected ? <View className="h-3 w-3 rounded-md bg-black" /> : null}
    </View>
  );
}
