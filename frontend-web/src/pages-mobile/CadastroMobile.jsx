import AuthFormMobile from "../components-mobile/AuthFormMobile.jsx";

export default function CadastroMobile(props) {
  return (
    <AuthFormMobile
      {...props}
      cadastro={true}
      onAlternar={props.onAbrirLogin}
    />
  );
}