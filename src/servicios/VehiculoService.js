import axios from 'axios';
import { API_URL } from '../Configuracion';
export const VehiculoService = {
    API_URL:API_URL,
    getAll:async ()=>{
         try {
            const response = await axios.get(`${VehiculoService.API_URL}/vehiculo`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el vehiculo", error);
        }
    },
       getById:async (id)=>{
         try {
            const response = await axios.get(`${VehiculoService.API_URL}/vehiculo/${id}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el vehiculo", error);
        }
    },
    save:async(vehiculo)=>{
         try {
            const response = await axios.post(`${VehiculoService.API_URL}/vehiculo`,vehiculo);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el vehiculo", error);
        }
    },
    delete:async(id)=>{
         try {
            const response = await axios.delete(`${VehiculoService.API_URL}/vehiculo/${id}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el vehiculo", error);
        }
    },
         getByVehiculoPorcliente:async (numerodoc)=>{
         try {
            const response = await axios.get(`${VehiculoService.API_URL}/vehiculo/cliente/${numerodoc}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el vehiculo", error);
        }
    },
    update:async(id,vehiculo)=>{
            try {
            const response = await axios.put(`${VehiculoService.API_URL}/vehiculo/${id}`,vehiculo);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el vehiculo", error);
        }
    }
}