import axios from 'axios';
import { API_URL } from '../Configuracion';
export const ProformaService = {
    API_URL: API_URL,
       save:async(proforma)=>{
         try {
            const response = await axios.post(`${ProformaService.API_URL}/proformas`,proforma);
            return response.data;
        } catch (error) {
            console.error("Error al guardar la proforma", error);
        }
    },
      getAll:async()=>{
         try {
            const response = await axios.get(`${ProformaService.API_URL}/proformas`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener las proformas", error);
        }
    },
     deleteById:async(id)=>{
         try {
            const response = await axios.delete(`${ProformaService.API_URL}/proformas/${id}`);
            return response.data;
        } catch (error) {
            console.error("Error al eliminar la proforma", error);
        }
    },
      getById:async(id)=>{
         try {
            const response = await axios.get(`${ProformaService.API_URL}/proformas/${id}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener las proformas", error);
        }},
        //reporte
getReporte: async (id) => {
  try {
    const response = await axios.get(
      `${ProformaService.API_URL}/reporte/${id}`,
      {
        responseType: "blob", // 🔥 CLAVE PARA PDF
      }
    );

    return response;

  } catch (error) {
    console.error("Error al obtener la proforma", error);
    throw error;
  }
},
   update:async(proforma,id)=>{
         try {
            const response = await axios.put(`${ProformaService.API_URL}/proformas/${id}`,proforma);
            return response.data;
        } catch (error) {
            console.error("Error al guardar la proforma", error);
        }
    },


}