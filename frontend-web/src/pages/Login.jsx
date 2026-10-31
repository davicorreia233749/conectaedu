import AuthForm from "../components/AuthForm.jsx";

export default function Login(props) {
  return <AuthForm {...props} cadastro={false} onAlternar={props.onAbrirCadastro} />;
}
