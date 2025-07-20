import { 
  Create, 
  SimpleForm, 
  TextInput, 
  NumberInput,
  BooleanInput,
  required,
  minValue,
  ArrayInput,
  SimpleFormIterator
} from "react-admin";

export const ProdutoCreate = () => (
  <Create>
    <SimpleForm>
      {/* Campos de Texto */}
      <TextInput source="nome" validate={required()} fullWidth />

      <ArrayInput source="imagemUrl" label="Imagens do Produto" validate={required()}>
        <SimpleFormIterator>
          <TextInput source="" label="URL da Imagem" />
        </SimpleFormIterator>
      </ArrayInput>

      <TextInput source="marca" validate={required()} fullWidth />
      <TextInput source="descricao" validate={required()} multiline fullWidth />
      <TextInput source="categoria" validate={required()} fullWidth />

      {/* Campos Numéricos */}
      <NumberInput 
        source="precoEmCentavos" 
        label="Preço (em centavos)"
        validate={[required(), minValue(0)]} 
      />
      
      <NumberInput 
        source="estoque" 
        validate={[required(), minValue(0)]} 
      />

      <TextInput source="linha" validate={required()} fullWidth />

      <NumberInput 
        source="ean" 
        label="EAN"
        validate={[minValue(0)]} 
      />

      {/* Medidas */}
      <NumberInput 
        source="width" 
        label="Largura (cm)"
        validate={[required(), minValue(0)]} 
      />
      
      <NumberInput 
        source="height" 
        label="Altura (cm)"
        validate={[required(), minValue(0)]} 
      />
      
      <NumberInput 
        source="length" 
        label="Comprimento (cm)"
        validate={[required(), minValue(0)]} 
      />
      
      <NumberInput 
        source="weight" 
        label="Peso (kg)"
        validate={[required(), minValue(0)]} 
        step={0.1}
      />

      {/* Campo Booleano */}
      <BooleanInput 
        source="ativo" 
        label="Disponível?"
        defaultValue={true}
        validate={required()} 
      />
    </SimpleForm>
  </Create>
);