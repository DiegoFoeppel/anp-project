import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// const items = [
//   { label: "Select a fruit", value: null },
//   { label: "Apple", value: "apple" },
//   { label: "Banana", value: "banana" },
//   { label: "Blueberry", value: "blueberry" },
// ];

type SelectProps = {
  data: string[];
  nome: string;
  value: string;
  onSelect: (valor: string) => void;
};

export function SelectSimples({ data, nome, onSelect, value }: SelectProps) {
  return (
    <Field className='w-full mb-2 p-0'>
      <FieldLabel>{nome}</FieldLabel>
      <Select
        value={value}
        onValueChange={(currentValue) => {
          onSelect(currentValue ?? "");
        }}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            {data.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}

export function SelectCombo({ data, nome, onSelect, value }: SelectProps) {
  return (
    <>
      <Combobox
        items={data}
        // null = nada escolhido, para o X de limpar não aparecer à toa
        value={value || null}
        onValueChange={(currentValue) => {
          onSelect(currentValue ?? "");
        }}
      >
        <ComboboxInput placeholder={nome} showClear />
        <ComboboxContent>
          <ComboboxEmpty>Nenhum item encontrado.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </>
  );
}
