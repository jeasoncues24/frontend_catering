
const API_BASE_URL = process.env.NEXT_PUBLIC_ENDPOINT_API_DEV || 'http://localhost:4000/api';

export interface ElectronicVoucherPayload {
  saleId: string;
  voucherType: 'factura' | 'boleta';
  client: {
    documentType: string;
    documentNumber: string;
    businessName?: string;
    name?: string;
    email: string;
    phone: string;
    address: string;
  };
  voucher: {
    issueDate: string;
    dueDate?: string;
    paymentCondition: string;
    observations?: string;
  };
  amounts: {
    subtotal: string;
    igv: string;
    total: string;
  };
}

/**
 * Generar comprobante electrónico
 */
export const generateElectronicVoucher = async (payload: ElectronicVoucherPayload) => {
  try {
    const response = await fetch(`${API_BASE_URL}/electronic-voucher/${payload.saleId}/generate-voucher`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok || !result.status) {
      throw new Error(result.message || 'Error al generar comprobante');
    }

    return result.data;
  } catch (error: any) {
    throw new Error(error.message || 'Error al generar comprobante electrónico');
  }
};

/**
 * Obtener información del comprobante
 */
export const getElectronicVoucher = async (saleId: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/electronic-voucher/${saleId}/voucher`, {
      headers: {
        'Content-Type': 'application/json',
      }
    });

    const result = await response.json();

    if (!response.ok || !result.status) {
      throw new Error(result.message || 'Error al obtener comprobante');
    }

    return result.data;
  } catch (error: any) {
    throw new Error(error.message || 'Error al obtener comprobante');
  }
};

/**
 * Enviar comprobante por email
 */
export const sendVoucherByEmail = async (saleId: string, email: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/electronic-voucher/${saleId}/voucher/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email })
    });

    const result = await response.json();

    if (!response.ok || !result.status) {
      throw new Error(result.message || 'Error al enviar comprobante');
    }

    return result;
  } catch (error: any) {
    throw new Error(error.message || 'Error al enviar comprobante');
  }
};