import axios from 'axios';
import { API_URL } from '../Configuracion'; 
export const ProductoService = {
    API_URL: API_URL,
    getByPaqueteId: async (paqueteId) => {
        console.log("paqueteId SERV", paqueteId); // Verifica el paqueteId
        try {
            const response = await axios.get(`${ProductoService.API_URL}/producto/paquete/${paqueteId}`);
        
            return response.data;
        } catch (error) {
            console.error("Error al obtener los productos", error);
        }
    },
    getAll: async () => {
        const response = await axios.get(`${ProductoService.API_URL}/producto`);
        return response.data;
    },
     getById:async (id)=>{
         try {
            const response = await axios.get(`${ProductoService.API_URL}/producto/${id}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el producto", error);
        }
    },
    save:async(producto)=>{
         try {
            const response = await axios.post(`${ProductoService.API_URL}/producto`,producto);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el producto", error);
        }
    },
    delete:async(id)=>{
         try {
            const response = await axios.delete(`${ProductoService.API_URL}/producto/${id}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el producto", error);
        }
    },
       stock:async(codigo)=>{
         try {
            const response = await axios.get(`${ProductoService.API_URL}/producto/stock/${codigo}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el producto", error);
        }
    },
    update:async(id,producto)=>{
         try {
            const response = await axios.put(`${ProductoService.API_URL}/producto/${id}`,producto);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el producto", error);
        }
    },
       getByDescripcion:async (descripcion)=>{
         try {
            const response = await axios.get(`${ProductoService.API_URL}/producto/descripcion/${descripcion}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el producto", error);
        }
    }
};
