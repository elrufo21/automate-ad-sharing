export interface FacebookGroupConfig {
  name: string;
  message: string;
  enabled: boolean;
}
export const FACEBOOK_GROUPS: FacebookGroupConfig[] = [
  {
    name: "compra y venta de todo huancayo",
    message: `
🏨 Lleva la gestión de tu hotel al siguiente nivel con EHotel.

Gestiona habitaciones, reservas, caja, inventario y facturación electrónica SUNAT.

📲 Solicita una demostración.
    `.trim(),
    enabled: true,
  },
  {
    name: "Compra y Venta Perú",
    message: `
🔥 Moderniza la administración de tu hotel con EHotel.

Controla reservas, habitaciones, ventas, caja, inventario y facturación electrónica SUNAT desde una sola plataforma.

📲 Escríbenos para solicitar una demostración.
    `.trim(),
    enabled: true,
  },
  {
    name: "SATIPO TODO VENDE TODO COMPRA",
    message: `
🏨 ¿Administras un hotel, hospedaje o alojamiento?

EHotel te permite gestionar habitaciones, reservas, estadías, caja, inventario, personal y comprobantes electrónicos.

📲 Solicita más información.
    `.trim(),
    enabled: true,
  },
];
