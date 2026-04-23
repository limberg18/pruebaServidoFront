import React, { useState } from "react";
import "./Login.css";
import { loginDto } from "../Types/Tipos";
import { AuthService } from "../servicios/AuthService";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const Login = () => {

  const [LoginDto, setLoginDto] = useState(loginDto);
  const navigate = useNavigate(); // 👈 AQUÍ

  const handleChange = (e) => {
    setLoginDto({
      ...LoginDto,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await AuthService.login(LoginDto);
      console.log("responde",response);
      localStorage.setItem("tipoUsuario",response.rol)
      if (response.status === true) { 
        await Swal.fire(
          "Bienvenido",
          `Hola ${response.nombre}`,
          "success"
        );

        navigate("/principal"); 

      }

    } catch (error) {
      Swal.fire("Error", "Credenciales incorrectas", "error");
    }
  };

  return (
    <div className="login-container">
      <div className="background-shapes"></div>

      <form className="login-card" onSubmit={handleSubmit}>
        <div className="brand">
          <h1>Taller de Mecánica "Toño"</h1>
          <span>Sistema de Gestión Automotriz</span>
        </div>

        <div className="input-group">
          <input
            type="text"
            name="username"
            value={LoginDto.username}
            onChange={handleChange}
            required
          />
          <label>Usuario</label>
        </div>

        <div className="input-group">
          <input
            type="password"
            name="password"
            value={LoginDto.password}
            onChange={handleChange}
            required
          />
          <label>Contraseña</label>
        </div>

        <div className="input-group">
          <select
            name="rol"
            value={LoginDto.rol}
            onChange={handleChange}
            required
            className="select-role"
          >
            <option value="">Seleccione Rol</option>
            <option value="ADMIN">ADMIN</option>
            <option value="CLIENTE">CLIENTE</option>
          </select>
        </div>

        <button type="submit" className="login-button">
          Ingresar
        </button>

        <div className="footer-text">
          © 2026 Taller Mecánico Toño
        </div>
      </form>
    </div>
  );
};

export default Login;