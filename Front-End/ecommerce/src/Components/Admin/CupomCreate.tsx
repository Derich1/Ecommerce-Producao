import { Create, SimpleForm, TextInput, SelectInput, NumberInput } from "react-admin";

const discountChoices = [
  { id: 'PERCENT', name: 'Percentual' },
  { id: 'FIXED',   name: 'Valor Fixo' },
];

export const CupomCreate = (props: any) => (
  <Create {...props}>
    <SimpleForm>
      <TextInput source="code" label="Código" />
      <SelectInput source="type" choices={discountChoices} label="Tipo" />
      <NumberInput source="amount" label="Valor/Percentual" />
    </SimpleForm>
  </Create>
);