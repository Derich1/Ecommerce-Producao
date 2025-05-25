import { Datagrid, DeleteButton, EditButton, List, NumberField, TextField } from "react-admin";

export const CupomList = (props: any) => (
  <List {...props}>
    <Datagrid rowClick="edit">
      <TextField source="code" label="Código" />
      <TextField source="type" label="Tipo" />
      <NumberField source="amount" label="Valor/Percentual" />
      <EditButton />
      <DeleteButton />
    </Datagrid>
  </List>
);