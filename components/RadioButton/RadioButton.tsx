import { View } from 'react-native';

type RadioButtonProps = {
  selected: boolean;
};

export default function RadioButton({ selected }: RadioButtonProps) {
  return (
    <View className="h-4 w-4 items-center justify-center rounded-xl border-2 border-black">
      {selected ? <View className="h-2 w-2 rounded-md bg-black" /> : null}
    </View>
  );
}
