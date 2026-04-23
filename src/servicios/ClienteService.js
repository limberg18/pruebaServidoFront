import axios from 'axios';
import { API_URL } from '../Configuracion';
export const ClienteService = {
    API_URL: API_URL,
    getByDocumento: async (documento) => {
        try {
            const response = await axios.get(`${ClienteService.API_URL}/clientes/dni/${documento}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el cliente", error);
        }
        
    },
    getAll:async ()=>{
         try {
            const response = await axios.get(`${ClienteService.API_URL}/clientes`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el cliente", error);
        }
    },
    save:async(cliente)=>{
         try {
            const response = await axios.post(`${ClienteService.API_URL}/clientes`,cliente);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el cliente", error);
        }
    },
    delete:async(idcliente)=>{
         try {
            const response = await axios.delete(`${ClienteService.API_URL}/clientes/${idcliente}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el cliente", error);
        }
    },
    update:async(id,cliente)=>{
          try {
            const response = await axios.put(`${ClienteService.API_URL}/clientes/${id}`,cliente);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el cliente", error);
        }
    }
}