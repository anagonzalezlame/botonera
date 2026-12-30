# Mi botonera

Sitio: https://botonerayesi.vercel.app

Página web para el celular con nueve botones que muestran, dicen en voz alta o mandan un mensaje corto por WhatsApp o como notificación de ntfy.

Los textos, íconos, colores y orden se cambian desde "Personalizar" y se guardan solo en el navegador de cada celular.

Es un sitio estático más dos funciones de Vercel: `api/avisar.js` reenvía el aviso cuando el celular no puede conectarse directo con ntfy, y `api/visto.js` lleva la respuesta de los botones "Visto" y "Voy" de la notificación. No tiene dependencias. Para publicarlo en Vercel alcanza con importar el repositorio y dejar la configuración que viene por defecto.
