import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';


interface CalculatorKeypadProps {
  onNumberPress: (value: string) => void;
  onOperatorPress: (value: string) => void;
  onBackspace: () => void;
  currentTheme: {
    accent: string;
    card: string;
    border: string;
    text: string;
    tertiaryBackground: string;
  };
  styles: any;
}

export const CalculatorKeypad: React.FC<CalculatorKeypadProps> = ({
  onNumberPress,
  onOperatorPress,
  onBackspace,
  currentTheme,
  styles,
}) => {
  const renderCalcButton = (value: string, onPress: () => void, isOperator = false) => {
    if (isOperator) {
      return (
        <TouchableOpacity
          style={[
            styles.calcButton,
            styles.operatorButtonLarge,
            { backgroundColor: currentTheme.accent + '20' },
          ]}
          onPress={onPress}
        >
          <Text style={[styles.operatorText, { color: currentTheme.accent }]}>
            {value}
          </Text>
        </TouchableOpacity>
      );
    }

    let isBackspace = false;
    let textStyle: any = { color: currentTheme.text };

    if (value === '⌫') {
      isBackspace = true;
      textStyle = [styles.calcButtonText, styles.backspaceText, { color: currentTheme.text }];
    } else {
      textStyle = [styles.calcButtonText, { color: currentTheme.text }];
    }

    return (
      <TouchableOpacity
        style={[
          styles.calcButton,
          { backgroundColor: currentTheme.card, borderColor: currentTheme.border },
        ]}
        onPress={onPress}
      >
        <Text style={textStyle}>{value}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.calculator, { backgroundColor: currentTheme.tertiaryBackground }]}>
      {/* Row 1: + 7 8 9 */}
      <View style={styles.calcRow}>
        {renderCalcButton('+', () => onOperatorPress('+'), true)}
        {renderCalcButton('7', () => onNumberPress('7'))}
        {renderCalcButton('8', () => onNumberPress('8'))}
        {renderCalcButton('9', () => onNumberPress('9'))}
      </View>

      {/* Row 2: − 4 5 6 */}
      <View style={styles.calcRow}>
        {renderCalcButton('−', () => onOperatorPress('-'), true)}
        {renderCalcButton('4', () => onNumberPress('4'))}
        {renderCalcButton('5', () => onNumberPress('5'))}
        {renderCalcButton('6', () => onNumberPress('6'))}
      </View>

      {/* Row 3: × 1 2 3 */}
      <View style={styles.calcRow}>
        {renderCalcButton('×', () => onOperatorPress('×'), true)}
        {renderCalcButton('1', () => onNumberPress('1'))}
        {renderCalcButton('2', () => onNumberPress('2'))}
        {renderCalcButton('3', () => onNumberPress('3'))}
      </View>

      {/* Row 4: ÷ . 0 ⌫ */}
      <View style={styles.calcRow}>
        {renderCalcButton('÷', () => onOperatorPress('÷'), true)}
        {renderCalcButton('.', () => onNumberPress('.'))}
        {renderCalcButton('0', () => onNumberPress('0'))}
        {renderCalcButton('⌫', onBackspace)}
      </View>
    </View>
  );
};
