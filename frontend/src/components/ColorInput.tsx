import './ColorInput.css';

interface ColorInputProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  disabled?: boolean;
}

/**
 * Componente de entrada de cor com color picker + input de texto hex editável.
 * O usuário pode escolher a cor pelo picker ou digitar o hexadecimal diretamente.
 */
export function ColorInput({ value, onChange, id, disabled = false }: ColorInputProps) {
  // Valida se é um hex válido (com ou sem #)
  const isValidHex = (hex: string): boolean => {
    const cleanHex = hex.startsWith('#') ? hex.slice(1) : hex;
    return /^[0-9A-Fa-f]{6}$/.test(cleanHex) || /^[0-9A-Fa-f]{3}$/.test(cleanHex);
  };

  // Normaliza o valor para sempre ter #
  const normalizeHex = (hex: string): string => {
    const cleanHex = hex.startsWith('#') ? hex : `#${hex}`;
    return cleanHex.toLowerCase();
  };

  // Manipula mudança no input de texto
  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    
    // Permite digitar livremente, mas só aplica se for válido
    if (newValue === '' || newValue === '#') {
      // Permite campo vazio temporariamente durante edição
      onChange(newValue);
    } else if (isValidHex(newValue)) {
      onChange(normalizeHex(newValue));
    } else {
      // Permite continuar digitando mesmo se ainda não for válido
      onChange(newValue);
    }
  };

  // Manipula mudança no color picker
  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  // Garante que o valor exibido no color picker seja válido
  const colorPickerValue = isValidHex(value) ? normalizeHex(value) : '#000000';

  return (
    <div className={`color-input ${disabled ? 'color-input--disabled' : ''}`}>
      <input
        type="color"
        id={id}
        className="color-input__picker"
        value={colorPickerValue}
        onChange={handleColorChange}
        disabled={disabled}
      />
      <input
        type="text"
        className="color-input__text"
        value={value}
        onChange={handleTextChange}
        placeholder="#000000"
        maxLength={7}
        disabled={disabled}
      />
    </div>
  );
}
