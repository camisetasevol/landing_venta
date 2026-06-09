'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import ImageCarousel from './ImageCarousel';
import { Remera } from '@/lib/types';

interface TshirtCardProps {
  remera: Remera;
}

export default function TshirtCard({ remera }: TshirtCardProps) {
  const [selectedTalle, setSelectedTalle] = useState<string | null>(null);

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-green-300">
      <CardHeader className="p-0">
        <ImageCarousel images={remera.imagenes} />
      </CardHeader>
      <CardContent className="p-4 md:p-6">
        <div className="flex items-start justify-between mb-2 gap-2">
          <h3 className="text-lg md:text-xl font-bold text-gray-900">{remera.titulo}</h3>
          <Badge className="bg-gradient-to-r from-green-600 to-blue-600 text-xs md:text-sm">
            {remera.categoria}
          </Badge>
        </div>
        <p className="text-gray-600 mb-2 line-clamp-2 text-sm md:text-base">{remera.descripcion}</p>
        <p className="text-2xl md:text-3xl font-bold text-green-600 mb-4">${remera.precio.toLocaleString()}</p>
        
        <div className="mb-4">
          <p className="text-sm font-semibold text-gray-700 mb-2">Talles disponibles:</p>
          <div className="flex flex-wrap gap-2">
            {remera.talles.map((talle) => (
              <button
                key={talle}
                onClick={() => setSelectedTalle(talle)}
                className={`px-3 py-2 md:px-4 rounded-lg border-2 transition-all text-sm ${
                  selectedTalle === talle
                    ? 'border-green-600 bg-green-600 text-white'
                    : 'border-gray-300 hover:border-green-600 text-gray-700'
                }`}
              >
                {talle}
              </button>
            ))}
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 md:p-6 pt-0">
        <Button
          asChild
          className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-semibold text-sm md:text-base"
          disabled={!selectedTalle}
        >
          <a
            href={remera.marketplaceLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2"
          >
            <ExternalLink className="h-4 w-4" />
            Ver en Marketplace
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
