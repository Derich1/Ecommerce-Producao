import { Edit, NumberInput, SelectInput, SimpleForm, TextInput } from "react-admin";

const discountChoices = [
  { id: 'PERCENT', name: 'Percentual' },
  { id: 'FIXED',   name: 'Valor Fixo' },
];

export const CupomEdit = (props: any) => (
  <Edit {...props}>
    <SimpleForm>
      <TextInput disabled source="code" label="Código" />
      <SelectInput source="type" choices={discountChoices} label="Tipo" />
      <NumberInput source="amount" label="Valor/Percentual" />
    </SimpleForm>
  </Edit>
);