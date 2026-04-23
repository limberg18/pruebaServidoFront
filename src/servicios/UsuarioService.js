import axios from 'axios';
import { API_URL } from '../Configuracion';
export const UsuarioService = {
    API_URL: API_URL,
 
    getAll:async ()=>{
         try {
            const response = await axios.get(`${UsuarioService.API_URL}/usuarios`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener los usuarios", error);
        }
    },
       getById:async (id)=>{
         try {
            const response = await axios.get(`${UsuarioService.API_URL}/usuarios/${id}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el vehiculo", error);
        }
    },
    save:async(usuario)=>{
         try {
            const response = await axios.post(`${UsuarioService.API_URL}/usuarios`,usuario);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el vehiculo", error);
        }
    },
    delete:async(id)=>{
         try {
            const response = await axios.delete(`${UsuarioService.API_URL}/usuarios/${id}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el vehiculo", error);
        }
    },
       
    update:async(id,vehiculo)=>{
            try {
            const response = await axios.put(`${UsuarioService.API_URL}/usuarios/${id}`,vehiculo);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el vehiculo", error);
        }
    }
}