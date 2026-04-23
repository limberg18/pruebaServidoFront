import React, { useMemo, useState, useRef, useEffect } from "react";
import { initialProductos, initialProductoForm, initialCliente } from "../Types/Tipos";
import PaqueteService from "../servicios/PaqueteService";
import { ProductoService } from "../servicios/ProductoService";
import { ClienteService } from "../servicios/ClienteService";
import { VehiculoService } from "../servicios/VehiculoService";
import { ProformaService } from "../servicios/ProformaService";
import { UsuarioService } from "../servicios/UsuarioService";
import "./PaginaPrincipal.css"
import Swal from 'sweetalert2'
import { useNavigate } from "react-router-dom";

export default function Principal() {


  const navigate = useNavigate();

  const [productos, setProductos] = useState(initialProductos);
  const [modalProductoAbierto, setModalProductoAbierto] = useState(false);
  const [modalUsuarioAbierto, setModalUsuarioAbierto] = useState(false);
  const [modalProformaAbierto, setModalProformaAbierto] = useState(false);
  const [modalClienteAbierto, setModalClienteAbierto] = useState(false);
  const [modalPaqueteAbierto, setModalPaqueteAbierto] = useState(false);
  const [modalVehiculoAbierto, setModalVehiculoAbierto] = useState(false);
  const [cliente, setCliente] = useState(initialCliente);
  const [proformaId, setProformaId] = useState(null);
  const [usuarios, setusuarios] = useState([])
  const [filtroDescripcion, setFiltroDescripcion] = useState("");
  const [usuarioForm, setUsuarioForm] = useState({
    username: "",
    nombre: "",
    email: "",
    password: "",
    rol: "",
    activo: true
  });

  const obtenerUsuarios = async () => {
    const response = await UsuarioService.getAll();
    setusuarios(response);
  }


  const [vehiculoCliente, setVehiculoCliente] = useState({
    placa: "",
    tipoDocumento: "",
    nroDocumento: "",
    nombre: "",
    direccion: "",
    telefono: "",
  });
  const [paquetes, setPaquetes] = useState([]);
  const [paqueteId, setPaqueteId] = useState(0);
  const [todosProductos, setTodosProductos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [vehiculos, setVehiculos] = useState([])

  const [placasvehiculos, setPlacasvehiculos] = useState([])
  const [detalle, setDetalle] = useState([]);
  const [linea, setLinea] = useState({ codigo: "", cantidad: 1 });
  const [paqueteSeleccionado, setPaqueteSeleccionado] = useState("");
  const [proformas, setProformas] = useState([]);
  const [tipoUsuario, settipoUsuario] = useState()

  const [clienteForm, setClienteForm] = useState({
    tipoDocumento: "DNI",
    nroDocumento: "",
    nombre: "",
    direccion: "",
    telefono: "",
    email: ""
  });

  useEffect(() => {
    const user = localStorage.getItem("tipoUsuario");
    settipoUsuario(user)
    obtenerUsuarios();

  }, [])


  const [vehiculoForm, setVehiculoForm] = useState({
    cliente: {
      id: ""
    },
    anhoFabricacion: "",
    placa: ""
  })

  const [paqueteForm, setPaqueteForm] = useState({
    nombre: ""
  });

  const [productoForm, setProductoForm] = useState({
    codigo: "",
    descripcion: "",
    precioCompra: "",
    precioVenta: "",
    stock: "",
    paquete: {
      id: ""
    }
  });

  const obtenerStock = async () => {
    let stock = await ProductoService.stock(codigo, cantidad);
    return stock;
  }

  const HandleGuardarUsuario = async () => {
    try {

   
      let response =null ;
      
      if(usuarioForm.id!=null){
        await  UsuarioService.update(usuarioForm.id,usuarioForm);
      }else{
          await UsuarioService.save(usuarioForm);
      }
      obtenerUsuarios();
    
      Swal.fire("Success", "Usuario guardado correctamente", "success");

    } catch (error) {
      Swal.fire("Error", "No se pudo guardar", "error");
    }
  };

  const getAllPaquetes = async () => {
    const paquetes = await PaqueteService.finAll();
    setPaquetes(paquetes);

  }

  const getAllProductos = async () => {

    const productos = await ProductoService.getByPaqueteId(paqueteId);
    setProductos(productos);
    console.log("productos", productos);
  }

  const getAllProductosTodos = async () => {
    const productos = await ProductoService.getAll();
    setTodosProductos(productos);

  }


  useEffect(() => {
    getAllPaquetes();
    getAllProductosTodos();
    getAllClientes();
    getAllVehiculos();

  }, []);

  useEffect(() => {
    getAllProductos();
  }, [paqueteId]);

  const productoSeleccionado = productos.find((p) => p.codigo === linea.codigo);

  const paquetesUnicos = Array.from(
    new Set(productos.map((p) => p.paquete).filter(Boolean))
  );

  const productosFiltrados =
    paqueteSeleccionado === ""
      ? productos
      : productos.filter((p) => p.paquete === paqueteSeleccionado);

  const totals = useMemo(() => {
    const subtotal = detalle.reduce((acc, item) => acc + item.precioVenta * item.cantidad, 0);
    const igv = subtotal * 0.18;
    return { subtotal, igv, total: subtotal + igv };
  }, [detalle]);


  const agregarProducto = (e) => {
    e.preventDefault();
    if (!productoForm.codigo || !productoForm.descripcion) return;
    const nuevo = {
      ...productoForm,
      precioVenta: Number(productoForm.precioVenta) || 0,
      stock: Number(productoForm.stock) || 0,
    };
    setProductos([...productos, nuevo]);
    setProductoForm({ codigo: "", descripcion: "", precioVenta: "", stock: "" });
    setModalProductoAbierto(false);
  };

  const agregarLinea = async (e) => {
    e.preventDefault();
    if (!productoSeleccionado) return;

    const nuevaCantidad = Number(linea.cantidad) || 1;

    const existente = detalle.find(
      (d) => d.codigo === productoSeleccionado.codigo
    );

    let cantidadTotal;

    // 🔥 SI ESTÁ EDITANDO → REEMPLAZAR
    if (proformaId !== null && existente) {
      cantidadTotal = nuevaCantidad;
    }
    // 🔥 SI ESTÁ CREANDO → ACUMULAR
    else {
      const cantidadActual = existente ? existente.cantidad : 0;
      cantidadTotal = cantidadActual + nuevaCantidad;
    }

    const stockDisponible = await ProductoService.stock(
      productoSeleccionado.codigo
    );

    if (cantidadTotal > stockDisponible) {
      Swal.fire({
        title: "Stock insuficiente",
        text: `Disponible: ${stockDisponible} | Intentaste registrar: ${cantidadTotal}`,
        icon: "warning",
        theme: "dark",
      });
      return;
    }

    if (existente) {
      setDetalle(
        detalle.map((d) =>
          d.codigo === productoSeleccionado.codigo
            ? { ...d, cantidad: cantidadTotal }
            : d
        )
      );
    } else {
      setDetalle([
        ...detalle,
        {
          id: productoSeleccionado.id,
          codigo: productoSeleccionado.codigo,
          descripcion: productoSeleccionado.descripcion,
          precioVenta: productoSeleccionado.precioVenta,
          cantidad: nuevaCantidad,
        },
      ]);
    }

    setLinea({ codigo: "", cantidad: 1 });
  };


  const quitarLinea = (codigo) => {
    setDetalle(detalle.filter((d) => d.codigo !== codigo));
  };

  const buscarClientePorDocumento = async () => {

    console.log(cliente.nroDocumento);
    const clienteEncontrado = await VehiculoService.getByVehiculoPorcliente(cliente.nroDocumento);

    console.log(clienteEncontrado);
    if (clienteEncontrado) {
      setVehiculoCliente({
        placa: clienteEncontrado.placa,
        tipoDocumento: clienteEncontrado.cliente.tipoDocumento,
        nroDocumento: clienteEncontrado.cliente.nroDocumento,
        nombre: clienteEncontrado.cliente.nombre,
        direccion: clienteEncontrado.cliente.direccion,
        telefono: clienteEncontrado.cliente.telefono
      })
    } else {
      alert("El cliente no existe");
    }

  }


  const getAllClientes = async () => {
    const clientes = await ClienteService.getAll();
    setClientes(clientes);

  }

  const HandleClienteCrud = () => {

    getAllClientes();
    setClienteForm({})
    setModalClienteAbierto(true);

  }

  const HandleVehiculoCrud = () => {

    setModalVehiculoAbierto(true);
  }

  const HandlePaqueteCrud = () => {

    setModalPaqueteAbierto(true);
  }

  const HandleProductoCrud = () => {

    setModalProductoAbierto(true);
  }


  const HandleUsuarioCrud = () => {

    setModalUsuarioAbierto(true);
  }


  const handleGuardarCliente = async () => {

    const errorValidacion = validarCliente();

    if (errorValidacion) {
      Swal.fire("Error", errorValidacion, "error");
      return;
    }


    let response;

    if (clienteForm.id == null) {
      response = await ClienteService.save(clienteForm);

      setClienteForm({
        id: null,
        tipoDocumento: "DNI",
        nroDocumento: "",
        nombre: "",
        direccion: "",
        telefono: "",
        email: ""
      });
    } else {
      response = await ClienteService.update(clienteForm.id, clienteForm);
    }
    // Limpiar formulario

    getAllClientes();

    if (!response.success) {
      Swal.fire("Error", response.message, "error");
      setClienteForm(clienteForm)
      return;
    } else {
      Swal.fire("Success", response.message, "success");
      return;
    }

  };


  const HandleEliminarCliente = async (idcliente) => {

  const result = await Swal.fire({
    title: "¿Eliminar cliente?",
    text: "Se eliminará el cliente del sistema",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
  });

  if (!result.isConfirmed) return;

  try {

    await ClienteService.delete(idcliente);

    await getAllClientes(); // 🔥 refresca tabla

    Swal.fire({
      icon: "success",
      title: "Eliminado",
      text: "Cliente eliminado correctamente"
    });

  } catch (error) {

    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudo eliminar el cliente"
    });

  }
};

  const handleGuardarVehiculo = async () => {
    let response;
    if (vehiculoForm.id == null) {
      response = await VehiculoService.save(vehiculoForm);
      setVehiculoForm({
        cliente: {
          id: 0
        },
        anhoFabricacion: "",
        placa: ""
      })
    } else {
      response = await VehiculoService.update(vehiculoForm.id, vehiculoForm);
    }

    console.log("response", response)
    getAllVehiculos();

    console.log(response)
    if (!response.success) {
      Swal.fire("Error", response.message, "error");
      setClienteForm(clienteForm)
      return;
    } else {
      Swal.fire("Success", response.message, "success");
      return;
    }



  }

  const getAllVehiculos = async () => {
    const response = await VehiculoService.getAll();
    setVehiculos(response);

  }

const HandleEliminarVehiculo = async (id) => {

  const result = await Swal.fire({
    title: "¿Eliminar vehículo?",
    text: "Se eliminará el vehículo del sistema",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
  });

  if (!result.isConfirmed) return;

  try {

    await VehiculoService.delete(id);

    await getAllVehiculos(); // 🔥 refresca tabla

    Swal.fire({
      icon: "success",
      title: "Eliminado",
      text: "Vehículo eliminado correctamente"
    });

  } catch (error) {

    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudo eliminar el vehículo"
    });

  }
};

  const HandleEditarVehiculo = (vehiculox) => {
    console.log(vehiculox)
    setVehiculoForm(vehiculox);
  }


 const handleEliminarPaquete = async (id) => {

  const result = await Swal.fire({
    title: "¿Eliminar paquete?",
    text: "Se eliminará el paquete del sistema",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
  });

  if (!result.isConfirmed) return;

  try {

    await PaqueteService.delete(id);

    await getAllPaquetes(); // 🔥 refresca tabla

    Swal.fire({
      icon: "success",
      title: "Eliminado",
      text: "Paquete eliminado correctamente"
    });

  } catch (error) {

    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudo eliminar el paquete"
    });

  }
};

  const handleEditarPaquete = (paquetex) => {
    setPaqueteForm(paquetex)
  }

  const HandleGuardarPaquete = async () => {

    let response;
    if (paqueteForm.id == null) {
      response = await PaqueteService.save(paqueteForm);
      setPaqueteForm({
        nombre: ""
      })

    } else {
      response = await PaqueteService.update(paqueteForm.id, paqueteForm)
    }
    console.log(response);

    getAllPaquetes();

    console.log(response)
    if (!response.success) {
      Swal.fire("Error", response.message, "error");
      setClienteForm(clienteForm)
      return;
    } else {
      Swal.fire("Success", response.message, "success");
      return;
    }
  }

  const HandleGuardarProducto = async () => {
    let response;
    console.log("ProductoForm", productoForm)
    if (productoForm.id == null) {
      response = await ProductoService.save(productoForm);
    } else {
      response = await ProductoService.update(productoForm.id, productoForm);
    }


    getAllProductos();
    getAllProductosTodos();


  }

  useEffect(() => {
    getAllProductos();
    getAllProductosTodos();

  }, [])

const HandleEliminarProducto = async (id) => {

  const result = await Swal.fire({
    title: "¿Eliminar producto?",
    text: "Se eliminará el producto del sistema",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
  });

  if (!result.isConfirmed) return;

  try {

    await ProductoService.delete(id);

    await getAllProductos();       // 🔥 refresca lista principal
    await getAllProductosTodos();  // 🔥 refresca combo / otra tabla

    Swal.fire({
      icon: "success",
      title: "Eliminado",
      text: "Producto eliminado correctamente"
    });

  } catch (error) {

    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudo eliminar el producto"
    });

  }
};
  const handleEditarProducto = (productox) => {
    console.log(productox);
    setProductoForm(productox)
  }




  const HandleProforma = async () => {

    if (!cliente.nroDocumento || !cliente.nombre) {
      alert("Debe seleccionar un cliente");
      return;
    }

    if (detalle.length === 0) {
      alert("Debe agregar al menos un producto");
      return;
    }

    // Calcular totales
    const subtotal = detalle.reduce((acc, item) => acc + (item.precioVenta * item.cantidad), 0);
    const igv = 0;
    const total = subtotal;

    const proformaData = {
      numero: generarNumeroProforma(),
      fechaVencimiento: calcularFechaVencimiento(),
      subtotal: parseFloat(subtotal.toFixed(2)),
      igv: parseFloat(igv.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      estado: "PENDIENTE",
      cliente: {
        id: cliente.id,
        nroDocumento: cliente.nroDocumento,
        nombre: cliente.nombre
      },
      vehiculo: {
        id: cliente.vehiculo_id
      },
      detalles: detalle.map(item => ({
        cantidad: item.cantidad,
        precioUnitario: parseFloat(item.precioVenta.toFixed(2)),
        total: parseFloat((item.precioVenta * item.cantidad).toFixed(2)),
        producto: {
          id: item.id,
          codigo: item.codigo,
          descripcion: item.descripcion
        }
      })),
      observacion: ""
    };

    try {

      let respuesta;

      if (proformaId != null) {
        respuesta = await ProformaService.update(proformaData, proformaId);
      } else {
        respuesta = await ProformaService.save(proformaData);
      }

      Swal.fire({
        title: 'Éxito',
        text: 'La proforma se registró correctamente',
        icon: 'success',
        confirmButtonText: 'Aceptar'
      });

      ObtenerProformas();


      // 🔥 AQUI ESTÁ LA CLAVE
      await getAllProductos();
      await getAllProductosTodos();

    } catch (error) {

      console.log("Error completo:", error);

      let mensaje = "Ha ocurrido un error en el servidor";

      if (error.response) {

        // Si viene de ResponseStatusException
        if (error.response.data?.message) {
          mensaje = error.response.data.message;
        }
        // Si viene como string directo
        else if (typeof error.response.data === "string") {
          mensaje = error.response.data;
        }
      }

      console.log("===============", mensaje)
      Swal.fire({
        title: 'Error',
        text: mensaje,
        icon: 'error',
        confirmButtonText: 'Aceptar'
      });
    }
  };

  const generarNumeroProforma = () => {
    // Genera un número único, por ejemplo: PRF-20250116-001
    const fecha = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `xxxx`;
  };

  //por siaca
  const calcularFechaVencimiento = () => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + 30); // 30 días de vigencia
    return fecha.toISOString().split('T')[0];
  };

  const obtenerVehiculoPorCliente = async (numeroDocumento) => {

    if (!numeroDocumento || numeroDocumento.trim() === "") {
      console.warn("Número de documento vacío");
      return;
    }

    let respuesta;
    try {

      respuesta = await VehiculoService.getByVehiculoPorcliente(numeroDocumento);
    } catch (error) {
      console.error("Error consultando vehículos", error);
      setVehiculos([]);
      return;
    }

    // 3️⃣ Validar respuesta
    if (!Array.isArray(respuesta) || respuesta.length === 0) {
      console.warn("No se encontraron vehículos");
      setVehiculos([]);
      return;
    }

    const vehiculo = respuesta[0];


    if (!vehiculo?.cliente) {
      console.error("Vehículo sin cliente", vehiculo);
      return;
    }


    setCliente(prev => ({
      ...prev,
      id: vehiculo.cliente.id,
      tipoDocumento: vehiculo.cliente.tipoDocumento ?? "",
      nroDocumento: vehiculo.cliente.nroDocumento ?? "",
      telefono: vehiculo.cliente.telefono ?? "",
      nombre: vehiculo.cliente.nombre ?? "",
      direccion: vehiculo.cliente.direccion,
      telefono: vehiculo.cliente.telefono,
      vehiculo_id: vehiculo.id
    }));


    setPlacasvehiculos(respuesta);
  };

  useEffect(() => {
    ObtenerProformas();
  }, []);

  const ObtenerProformas = async () => {
    const response = await ProformaService.getAll();
    setProformas(response);
    console.log("PROFORMAS",response);
  }

  const formatoSoles = new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  });


  const HandleEditarProforma = async (id) => {
    const respuesta = await ProformaService.getById(id);
    console.log("respuesta", respuesta);
    setCliente(respuesta.cliente);
    setModalProformaAbierto(true);

    // 🔥 MAPEO CORRECTO
    const detallesMapeados = respuesta.detalles.map(d => ({
      id: d.producto.id,
      codigo: d.producto.codigo,
      descripcion: d.producto.descripcion,
      precioVenta: d.precioUnitario, // 🔑 clave
      cantidad: d.cantidad
    }));

    setProformaId(respuesta.id)
    console.log("id", respuesta.id)
    setPlacasvehiculos([respuesta.vehiculo])

    setDetalle(detallesMapeados);
  };


  const HandleEliminarProforma = async (id) => {

    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: 'Esta acción eliminará la proforma permanentemente.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {

      try {

        await ProformaService.deleteById(id);

        await Swal.fire(
          'Eliminado',
          'La proforma fue eliminada correctamente.',
          'success'
        );

        ObtenerProformas();

      } catch (error) {

        Swal.fire(
          'Error',
          'No se pudo eliminar la proforma.',
          'error'
        );

      }
    }
  };

  const HandleEmitirProforma = async (id) => {
    try {
      const response = await ProformaService.getReporte(id);

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `proforma_${id}.pdf`;
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Error al descargar la proforma", error);

    }
  };

  const HandleModalProformaAbierto = () => {
    setModalProformaAbierto(true);
    setProformaId(null);
    setCliente(initialCliente);
    console.log(proformaId)

  }

  const actualizarDetalle = (codigo, campo, valor) => {
    setDetalle(prev =>
      prev.map(d =>
        d.codigo === codigo
          ? { ...d, [campo]: Number(valor) }
          : d
      )
    );
  };

  const HandleEditarCliente = (clientex) => {
    console.log(clientex)
    setClienteForm(clientex)
  }

  const validarCliente = () => {

    if (!clienteForm.tipoDocumento) {
      return "Debe seleccionar tipo de documento";
    }

    if (!clienteForm.nroDocumento.trim()) {
      return "Debe ingresar número de documento";
    }

    if (clienteForm.tipoDocumento === "DNI" && clienteForm.nroDocumento.length !== 8) {
      return "El DNI debe tener 8 dígitos";
    }

    if (clienteForm.tipoDocumento === "RUC" && clienteForm.nroDocumento.length !== 11) {
      return "El RUC debe tener 11 dígitos";
    }

    if (!clienteForm.nombre.trim()) {
      return "Debe ingresar nombre";
    }

    if (!clienteForm.telefono.trim()) {
      return "Debe ingresar teléfono";
    }

    if (!clienteForm.email.trim()) {
      return "Debe ingresar email";
    }

    return null;
  };

  const handleLogout = () => {
    // 🔥 eliminar sesión
    localStorage.removeItem("user");
    console.log("cerrar session")

    // opcional: limpiar todo
    localStorage.clear();

    // redirigir al login
    navigate("/");
  };

const HandleEliminarUsuario = async (id) => {

  const result = await Swal.fire({
    title: "¿Eliminar usuario?",
    text: "Esta acción no se puede deshacer",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
  });

  if (!result.isConfirmed) return;

  try {

    await UsuarioService.delete(id);

    await obtenerUsuarios(); // 🔥 refresca tabla

    Swal.fire({
      icon: "success",
      title: "Eliminado",
      text: "Usuario eliminado correctamente"
    });

  } catch (error) {

    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudo eliminar el usuario"
    });

  }
};

const HandleEditarUsuario=(usuario)=>{
  setUsuarioForm(usuario);
  console.log(usuarioForm);
}

useEffect(() => {

  if(filtroDescripcion.trim()===""){
     getAllProductosTodos();
  }

}, [filtroDescripcion])


const handleBuscarProducto = async () => {

const filtrados=await ProductoService.getByDescripcion(filtroDescripcion);

  
  setTodosProductos(filtrados);
};

  return (
    <div className="pagina">
      {/* Header */}
      <header className="header">
        <div className="logo">TALLER DE MECÁNICA "TOÑO"</div>
        <div className="menu">
          <button className="btn-ghost" onClick={HandleClienteCrud}>Clientes</button>
          <button className="btn-ghost" onClick={HandleVehiculoCrud}>Vehiculos</button>
          <button className="btn-ghost" onClick={HandlePaqueteCrud} >Paquete</button>
          <button className="btn-ghost" onClick={HandleProductoCrud}> Producto</button>
          {tipoUsuario === "ADMIN"
            && <button className="btn-ghost" onClick={HandleUsuarioCrud}>
              Usuario
            </button>
          }
          <button className="btn-login" onClick={handleLogout}>Cerrar Sesión</button>
        </div>
      </header>

      {/* Contenido */}
      <main className="contenido" id="productos">
        <div className="acciones-bar">
          <button className="btn-primary" onClick={HandleModalProformaAbierto}>
            Emitir proforma
          </button>
        </div>

        <div className="tabla-wrapper">
          <table className="tabla-productos">
            <thead>
              <tr>
                <th>Código de Proforma</th>
                <th>Fecha de Emisión</th>
                <th>Cliente</th>
                <th>Monto total</th>
                  <th colSpan={3} style={{ textAlign: "center" }}>
  Acciones
</th>
              </tr>
            </thead>
            <tbody>
              {proformas.map(p => (
                <tr key={p.numero}>
                  <td>{p.numero}</td>
                  <td>{p.fechaEmision}</td>
                  <td>{p.nombre}</td>
                  <td>{formatoSoles.format(p.total)}</td>
                  <td>
  <div className="acciones">
    <button className="btn-ghost btn-editar" onClick={() => HandleEditarProforma(p.id)}>✏️ Editar</button>
    <button className="btn-ghost btn-eliminar" onClick={() => HandleEliminarProforma(p.id)}>🗑 Eliminar</button>
    <button className="btn-ghost btn-ver" onClick={() => HandleEmitirProforma(p.id)}>📄 Ver</button>
  </div>
</td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        © 2025 MiEmpresa · Todos los derechos reservados
      </footer>

{modalProductoAbierto && (
  <div className="modal-backdrop" onClick={() => setModalProductoAbierto(false)}>
    <div className="modal large" onClick={(e) => e.stopPropagation()}>

      {/* HEADER */}
      <header className="modal-header">
        <h3>Gestión de Productos</h3>
        <button className="btn-ghost" onClick={() => setModalProductoAbierto(false)}>
          Cerrar
        </button>
      </header>

      {/* ===== SECCIÓN 1: FORMULARIO ===== */}
      <div className="seccion-formulario">


        <form className="form-grid" onSubmit={agregarProducto}>

          <label style={{ gridColumn: "1 / -1" }}>
            Paquete
            <select
              value={productoForm.paquete.id}
              onChange={(e) =>
                setProductoForm({ ...productoForm, paquete: { id: e.target.value } })
              }
              required
            >
              {paquetes.map((paquete) => (
                <option key={paquete.id} value={paquete.id}>
                  {paquete.nombre}
                </option>
              ))}
            </select>
          </label>

          <label>
            Código
            <input
              value={productoForm.codigo}
              onChange={(e) => setProductoForm({ ...productoForm, codigo: e.target.value })}
              required
            />
          </label>

          <label>
            Descripción
            <input
              value={productoForm.descripcion}
              onChange={(e) => setProductoForm({ ...productoForm, descripcion: e.target.value })}
              required
            />
          </label>

          <label>
            Precio compra
            <input
              type="number"
              value={productoForm.precioCompra}
              onChange={(e) => setProductoForm({ ...productoForm, precioCompra: e.target.value })}
              required
            />
          </label>

          <label>
            Precio venta
            <input
              type="number"
              value={productoForm.precioVenta}
              onChange={(e) => setProductoForm({ ...productoForm, precioVenta: e.target.value })}
              required
            />
          </label>

          <label>
            Stock
            <input
              type="number"
              value={productoForm.stock}
              onChange={(e) => setProductoForm({ ...productoForm, stock: e.target.value })}
              required
            />
          </label>

          {/* ACCIONES dentro del formulario, al lado de los inputs */}
          <div className="modal-actions" style={{ gridColumn: "1 / -1", marginTop: "4px" }}>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setModalProductoAbierto(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={HandleGuardarProducto}
            >
              Guardar
            </button>
          </div>

        </form>
      </div>

  

      {/* ===== SECCIÓN 2: BÚSQUEDA + TABLA ===== */}
      <div className="seccion-busqueda">
      
        <div className="form-grid" style={{ marginBottom: "14px" }}>
          <label style={{ gridColumn: "1 / -1" }}>
            Buscar por descripción
            <div style={{ display: "flex", gap: "10px" }}>
              <input
                value={filtroDescripcion}
                onChange={(e) => setFiltroDescripcion(e.target.value)}
                placeholder="Ingrese descripción..."
              />
              <button
                type="button"
                className="btn-primary"
                onClick={handleBuscarProducto}
              >
                Buscar
              </button>
            </div>
          </label>
        </div>

        {/* TABLA */}
        <div className="tabla-wrapper">
          <table className="tabla-productos">
            <thead>
              <tr>
                <th>Paquete</th>
                <th>Código</th>
                <th>Descripción</th>
                <th>Compra</th>
                <th>Venta</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {todosProductos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty">
                    No hay productos registrados
                  </td>
                </tr>
              ) : (
                todosProductos.map((producto) => (
                  <tr key={producto.id}>
                    <td>{producto.paquete?.nombre}</td>
                    <td>{producto.codigo}</td>
                    <td>{producto.descripcion}</td>
                    <td>S/ {producto.precioCompra}</td>
                    <td>S/ {producto.precioVenta}</td>
                    <td>{producto.stock}</td>
                    <td className="acciones">
                      <button
                        className="btn-ghost btn-editar"
                        onClick={() => handleEditarProducto(producto)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn-ghost btn-eliminar"
                        onClick={() => HandleEliminarProducto(producto.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  </div>
)}


      {modalPaqueteAbierto && (
        <div className="modal-backdrop" onClick={() => setModalPaqueteAbierto(false)}>
          <div className="modal large" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <h3>Gestión de Paquetes</h3>
              <button className="btn-ghost" onClick={() => setModalPaqueteAbierto(false)}>
                Cerrar
              </button>
            </header>

            {/* FORMULARIO */}
            <form className="form-grid" >
              <label style={{ gridColumn: '1 / -1' }}>
                Nombre
                <input
                  value={paqueteForm.nombre}
                  onChange={(e) =>
                    setPaqueteForm({ ...paqueteForm, nombre: e.target.value })
                  }
                  required
                  maxLength={150}
                />
              </label>

              <div style={{ gridColumn: '1 / -1' }} className="modal-actions">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setModalPaqueteAbierto(false)}
                >
                  Cancelar
                </button>
                <button type="button" className="btn-secondary" onClick={HandleGuardarPaquete}>
                  Guardar
                </button>
              </div>
            </form>

            <hr />

            {/* TABLA */}
            <div className="tabla-wrapper">
              <table className="tabla-productos">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {paquetes.length === 0 ? (
                    <tr>
                      <td colSpan={2} style={{ textAlign: "center", color: "#6b7280" }}>
                        No hay paquetes registrados
                      </td>
                    </tr>
                  ) : (
                    paquetes.map((paquete) => (
                      <tr key={paquete.id}>
                        <td>{paquete.nombre}</td>
                        <td>
                          <button className="btn-ghost btn-ghost btn-editar" onClick={() => handleEditarPaquete(paquete)}>Editar</button>
                          <button
                            className="btn-ghost btn-ghost btn-eliminar"
                            onClick={() => handleEliminarPaquete(paquete.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      {modalProformaAbierto && (
        <div className="modal-backdrop" onClick={() => setModalProformaAbierto(false)}>
          <div className="modal large" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <h3>Emitir proforma</h3>
              <button className="btn-ghost" onClick={() => setModalProformaAbierto(false)}>
                Cerrar
              </button>
            </header>

            <div className="form-grid">

              <label>
                Nro documento
                <input
                  value={cliente.nroDocumento}
                  onChange={(e) =>
                    setCliente({ ...cliente, nroDocumento: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      obtenerVehiculoPorCliente(cliente.nroDocumento);
                    }
                  }}
                />

              </label>
              <label>
                Nombre
                <input
                  value={cliente.nombre}
                  onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })}
                />
              </label>

              <label>
                Placa vehículo

                <select onChange={(e) => setCliente({ ...cliente, vehiculo_id: e.target.value })}>
                  {placasvehiculos.map(v => <option key={v.id} value={v.id}>{v.placa}</option>)}
                </select>
              </label>
            </div>

            <hr />

            <form className="form-grid form-grid-items" onSubmit={agregarLinea}>
              <label>
                Paquete {paqueteId}
                <select
                  value={paqueteId || ""}
                  onChange={(e) => setPaqueteId(e.target.value)}
                >
                  <option value="0">Seleccionar paquete</option>
                  {paquetes.map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </label>
              <label className="label-producto">
                Producto
                <select
                  value={linea.codigo || ""}
                  onChange={(e) => setLinea({ ...linea, codigo: e.target.value })}
                >
                  <option value="0">Seleccionar producto</option>
                  {productos.map((p) => (
                    <option key={p.codigo} value={p.codigo}>{p.codigo} - {p.descripcion}</option>
                  ))}
                </select>
              </label>
              <label>
                Cantidad
                <input
                  type="number"
                  min="1"
                  value={linea.cantidad}
                  onChange={(e) => setLinea({ ...linea, cantidad: e.target.value })}
                  required
                />
              </label>
              <div className="btn-agregar-wrapper">
                <button type="submit" className="btn-secondary btn-compact">
                  Agregar
                </button>
              </div>
            </form>

            <div className="tabla-wrapper">
              <table className="tabla-productos">
                <thead>
                  <tr>
                    <th>Cod.</th>
                    <th>Descripción</th>
                    <th>Cant.</th>
                    <th>Precio</th>
                    <th>Importe</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {detalle.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", color: "#6b7280" }}>
                        Sin items
                      </td>
                    </tr>
                  )}

                  {detalle.map((d) => (
                    <tr key={d.codigo}>
                      <td>{d.codigo}</td>
                      <td>{d.descripcion}</td>

                      {/* CANTIDAD EDITABLE */}
                      <td>
                        <input
                          type="number"
                          min="1"
                          value={d.cantidad}
                          onChange={(e) =>
                            actualizarDetalle(d.codigo, "cantidad", e.target.value)
                          }
                          onFocus={(e) => e.target.select()}
                          className="input-inline"
                        />
                      </td>

                      {/* PRECIO EDITABLE */}
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={d.precioVenta}
                          onChange={(e) =>
                            actualizarDetalle(d.codigo, "precioVenta", e.target.value)
                          }
                          onFocus={(e) => e.target.select()}
                          className="input-inline"
                        />
                      </td>

                      {/* IMPORTE */}
                      <td>{(d.precioVenta * d.cantidad).toFixed(2)}</td>

                      <td>
                        <button
                          className="btn-ghost"
                          onClick={() => quitarLinea(d.codigo)}
                        >
                          Quitar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>

                <tfoot>
                  <tr>
                    <td colSpan={4} style={{ textAlign: "right", fontWeight: 700 }}>
                      Total
                    </td>
                    <td colSpan={2}>{totals.subtotal.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="modal-actions end">
              <button className="btn-ghost" onClick={() => setModalProformaAbierto(false)}>
                Cancelar
              </button>
              <button className="btn-primary" onClick={HandleProforma}>Guardar proforma</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Cliente */}
      {modalClienteAbierto && (
        <div className="modal-backdrop" onClick={() => setModalClienteAbierto(false)}>
          <div className="modal large" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <h3>Gestión de Clientes</h3>
              <button className="btn-ghost" onClick={() => setModalClienteAbierto(false)}>
                Cerrar
              </button>
            </header>

            <form className="form-grid" >
              <label>
                Tipo documento
                <select
                  value={clienteForm.tipoDocumento}
                  onChange={(e) => setClienteForm({ ...clienteForm, tipoDocumento: e.target.value })}
                >

                  <option value="DNI" >DNI</option>
                  <option value="RUC">RUC</option>
                  <option value="CE">Carnet de Extranjería</option>
                  <option value="Pasaporte">Pasaporte</option>
                </select>
              </label>
              <label>
                Nro documento
                <input maxLength={20} value={clienteForm.nroDocumento}
                  onChange={(e) => setClienteForm({ ...clienteForm, nroDocumento: e.target.value })} />
              </label>
              <label>
                Nombre
                <input maxLength={150}
                  value={clienteForm.nombre}
                  onChange={(e) => setClienteForm({ ...clienteForm, nombre: e.target.value })}
                />
              </label>
              <label>
                Dirección
                <input maxLength={200}
                  value={clienteForm.direccion}
                  onChange={(e) => setClienteForm({ ...clienteForm, direccion: e.target.value })}
                />
              </label>
              <label>
                Teléfono
                <input maxLength={20}
                  value={clienteForm.telefono}
                  onChange={(e) => setClienteForm({ ...clienteForm, telefono: e.target.value })}
                />
              </label>
              <label>
                Email
                <input type="email" maxLength={150}
                  value={clienteForm.email}
                  onChange={(e) => setClienteForm({ ...clienteForm, email: e.target.value })}
                />
              </label>
              <div style={{ gridColumn: '1 / -1' }} className="modal-actions">
                <button type="button" className="btn-ghost" onClick={() => {
                  setClienteForm({
                    id: null,
                    nombre: "",
                    nroDocumento: "",
                    telefono: "",
                    email: "",
                    direccion: ""
                  });
                }}>
                  Limpiar
                </button>
                <button type="button" className="btn-secondary" onClick={handleGuardarCliente}>
                  Guardar
                </button>
              </div>
            </form>

            <hr />

            <div className="tabla-wrapper">
              <table className="tabla-productos">
                <thead>
                  <tr>
                    <th>Tipo Doc.</th>
                    <th>Nro Documento</th>
                    <th>Nombre</th>
                    <th>Dirección</th>
                    <th>Teléfono</th>
                    <th>Email</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {clientes.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", color: "#6b7280" }}>
                        No hay clientes registrados
                      </td>
                    </tr>
                  ) : (
                    clientes.map((cliente) => (
                      <tr key={cliente.id}>
                        <td>{cliente.tipoDocumento}</td>
                        <td>{cliente.nroDocumento}</td>
                        <td>{cliente.nombre}</td>
                        <td>{cliente.direccion}</td>
                        <td>{cliente.telefono}</td>
                        <td>{cliente.email}</td>
                        <td>
                          <button className="btn-ghost btn-ghost btn-editar" onClick={() => HandleEditarCliente(cliente)}>Editar</button>
                          <button className="btn-ghost btn-ghost btn-eliminar" onClick={() => HandleEliminarCliente(cliente.id)}>Eliminar</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal Vehículo */}
      {modalVehiculoAbierto && (
        <div className="modal-backdrop" onClick={() => setModalVehiculoAbierto(false)}>
          <div className="modal large" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <h3>Gestión de Vehículos</h3>
              <button className="btn-ghost" onClick={() => setModalVehiculoAbierto(false)}>
                Cerrar
              </button>
            </header>

            <form className="form-grid">
              <label style={{ gridColumn: '1 / -1' }}>
                Cliente
                <select value={vehiculoForm.cliente.id} onChange={(e) =>
                  setVehiculoForm({
                    ...vehiculoForm,
                    cliente: {
                      id: e.target.value
                    }
                  })
                } >
                  {clientes.map(cliente => <option value={cliente.id} key={cliente.id}>{cliente.nombre}-{cliente.id}</option>)}

                </select>
              </label>
              <label>
                Año Fabricación
                <input maxLength={20} placeholder="2024" value={vehiculoForm.anhoFabricacion} onChange={(e) => setVehiculoForm({ ...vehiculoForm, anhoFabricacion: e.target.value })} />
              </label>
              <label>
                Placa
                <input type="text" placeholder="ABC-123" value={vehiculoForm.placa} onChange={(e) => setVehiculoForm({ ...vehiculoForm, placa: e.target.value })} />
              </label>
              <div style={{ gridColumn: '1 / -1' }} className="modal-actions">
                <button type="button" className="btn-ghost">
                  Limpiar
                </button>
                <button type="button" className="btn-secondary" onClick={handleGuardarVehiculo}>
                  Guardar
                </button>
              </div>
            </form>

            <hr />

            <div className="tabla-wrapper">
              <table className="tabla-productos">
                <thead>
                  <tr>

                    <th>Año Fabricación</th>
                    <th>Placa</th>
                    <th>Cliente</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>

                  {vehiculos.length === 0 ? (
                    <tr>
                      <td colSpan={2} style={{ textAlign: "center", color: "#6b7280" }}>
                        No hay vehiculos registrados
                      </td>
                    </tr>
                  ) : (
                    vehiculos.map(vehiculo =>
                      <tr key={vehiculo.id}>
                        <td >{vehiculo.anhoFabricacion}</td>
                        <td >{vehiculo.placa}</td>
                        <td >{vehiculo.cliente.nombre}</td>
                        <td>
                          <button className="btn-ghost btn-ghost btn-editar" onClick={() => HandleEditarVehiculo(vehiculo)}>Editar</button>
                          <button className="btn-ghost btn-ghost btn-eliminar" onClick={() => HandleEliminarVehiculo(vehiculo.id)}>Eliminar</button>
                        </td>
                      </tr>
                    )

                  )
                  }


                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


   {modalUsuarioAbierto && (
  <div className="modal-backdrop" onClick={() => setModalUsuarioAbierto(false)}>
    <div className="modal large" onClick={(e) => e.stopPropagation()}>

      {/* HEADER */}
      <header className="modal-header">
        <h3>Gestión de Usuarios</h3>
        <button
          className="btn-ghost"
          onClick={() => setModalUsuarioAbierto(false)}
        >
          Cerrar
        </button>
      </header>

      {/* ===== FORMULARIO ===== */}
      <form className="form-grid">

        <label>
          Username
          <input
            value={usuarioForm.username}
            onChange={(e) =>
              setUsuarioForm({ ...usuarioForm, username: e.target.value })
            }
          />
        </label>

        <label>
          Nombre y Apellidos
          <input
            value={usuarioForm.nombre}
            onChange={(e) =>
              setUsuarioForm({ ...usuarioForm, nombre: e.target.value })
            }
          />
        </label>

        <label>
          Email
          <input
            value={usuarioForm.email}
            onChange={(e) =>
              setUsuarioForm({ ...usuarioForm, email: e.target.value })
            }
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={usuarioForm.password}
            onChange={(e) =>
              setUsuarioForm({ ...usuarioForm, password: e.target.value })
            }
          />
        </label>

        <label>
          Rol
          <select
            value={usuarioForm.rol}
            onChange={(e) =>
              setUsuarioForm({ ...usuarioForm, rol: e.target.value })
            }
          >
            <option value="">Seleccione</option>
            <option value="ADMIN">ADMIN</option>
            <option value="CLIENTE">CLIENTE</option>
          </select>
        </label>

        <label>
          Activo
          <select
            value={usuarioForm.activo}
            onChange={(e) =>
              setUsuarioForm({
                ...usuarioForm,
                activo: e.target.value === "true",
              })
            }
          >
            <option value="true">Activo</option>
            <option value="false">Inactivo</option>
          </select>
        </label>

        {/* BOTONES */}
        <div style={{ gridColumn: "1 / -1" }} className="modal-actions">
          <button
            type="button"
            className="btn-ghost"
            onClick={() =>
              setUsuarioForm({
                username: "",
                nombre: "",
                email: "",
                password: "",
                rol: "",
                activo: true
              })
            }
          >
            Limpiar
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={HandleGuardarUsuario}
          >
            Guardar
          </button>
        </div>

      </form>

      <hr />

      {/* ===== TABLA ===== */}
      <div className="tabla-wrapper">
        <table className="tabla-productos">
          <thead>
            <tr>
              <th>Username</th>
              <th>Nombre</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {usuarios.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "#6b7280" }}>
                  No hay usuarios registrados
                </td>
              </tr>
            ) : (
              usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td>{u.nombre}</td>
                  <td>{u.rol}</td>

                  {/* 🔥 ESTADO BONITO */}
                  <td>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "8px",
                        color: "white",
                        backgroundColor: u.activo ? "#16a34a" : "#dc2626"
                      }}
                    >
                      {u.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>

                  <td>
                    <button
                      className="btn-ghost btn-ghost btn-editar"
                      onClick={() => HandleEditarUsuario(u)}
                    >
                      Editar
                    </button>

                    <button
                      className="btn-ghost btn-ghost btn-eliminar"
                      onClick={() => HandleEliminarUsuario(u.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>

        </table>
      </div>

    </div>
  </div>
)}

    </div>
  );
}