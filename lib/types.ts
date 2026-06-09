export interface Remera {
  id: number;
  titulo: string;
  descripcion: string;
  categoria: string;
  imagenes: string[];
  talles: string[];
  precio: number;
  marketplaceLink: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}
