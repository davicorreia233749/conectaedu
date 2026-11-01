
import AuthMobile from "../components-mobile/AuthFormMobile.jsx";

export default function CadastroMobile(props) {
  return (
    <AuthMobile
      {...props}
      cadastro
      onAlternar={props.onAbrirLogin}
    />
  );
}
