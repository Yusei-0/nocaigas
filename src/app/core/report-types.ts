import { ReportType } from './models';

export const REPORT_TYPES: ReportType[] = [
  { value: 'fake_sale', label: 'Venta falsa', hint: 'Producto que no entregaron o publicacion enganosa.' },
  { value: 'fake_ticket_sale', label: 'Venta de pasaje falso', hint: 'Pasaje, reserva o viaje ofrecido con cobro sospechoso.' },
  { value: 'fake_rental', label: 'Alquiler falso', hint: 'Reserva, adelanto o anuncio de vivienda dudoso.' },
  { value: 'suspicious_transfer', label: 'Transferencia sospechosa', hint: 'Solicitud de pago, captura o comprobante extrano.' },
  { value: 'fake_profile', label: 'Perfil falso', hint: 'Identidad o cuenta que parece no corresponder.' },
  { value: 'identity_impersonation', label: 'Suplantacion de identidad', hint: 'Alguien se hace pasar por otra persona o entidad.' },
  { value: 'whatsapp_scam', label: 'Estafa por WhatsApp', hint: 'Mensaje, enlace, premio u oferta sospechosa.' },
  { value: 'money_request', label: 'Pedido de dinero sospechoso', hint: 'Urgencia o presion para enviar dinero.' },
  { value: 'other', label: 'Otro', hint: 'Otro comportamiento sospechoso.' },
];

export function reportTypeLabel(value?: string): string {
  return REPORT_TYPES.find((item) => item.value === value)?.label ?? 'Reporte comunitario';
}
