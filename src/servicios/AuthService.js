import axios from 'axios';
import { API_URL } from '../Configuracion';
export const AuthService = {
    API_URL: API_URL,
    login :async (loginDto)=>{
          try {
            const response = await axios.post(`${AuthService.API_URL}/auth/login`,loginDto);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el cliente", error);
        }
    }

}