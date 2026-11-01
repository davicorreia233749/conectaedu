import AuthFormMobile from "../components-mobile/AuthFormMobile.jsx";

export default function LoginMobile(props) {
  return (
    <AuthFormMobile
      {...props}
      cadastro={false}
      onAlternar={props.onAbrirCadastro}
    />
  );
}