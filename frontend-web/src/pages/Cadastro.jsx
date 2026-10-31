import AuthForm from "../components/AuthForm.jsx";

export default function Cadastro(props) {
  return <AuthForm {...props} cadastro onAlternar={props.onAbrirLogin} />;
}
