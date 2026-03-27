# CIFRADO — AES-256-GCM para biométricos

> Las fotos y huellas dactilares deben convertirse a base64 y cifrarse con AES-256-GCM
> antes de enviarse a la PUI. La clave la proporciona el área técnica de la PUI.

---

## Proceso completo

```
Archivo original (imagen/huella)
        │
        ▼
  Convertir a base64
        │
        ▼
  Cifrar con AES-256-GCM (clave proporcionada por PUI)
        │
        ▼
  Incluir en el payload JSON como string cifrado
```

---

## 1. BiometricoService

```typescript
// src/common/crypto/biometrico.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

@Injectable()
export class BiometricoService {
  private readonly logger = new Logger(BiometricoService.name);
  private readonly algoritmo = 'aes-256-gcm';

  // El IV (nonce) es de 12 bytes para GCM — estándar recomendado
  private readonly IV_BYTES  = 12;
  // El auth tag de GCM es de 16 bytes
  private readonly TAG_BYTES = 16;

  constructor(private readonly config: ConfigService) {}

  /**
   * Cifra un buffer con AES-256-GCM.
   * Devuelve: base64( IV (12b) + authTag (16b) + ciphertext )
   * El receptor necesita conocer este formato para descifrar.
   */
  cifrar(datos: Buffer): string {
    const clave = this.obtenerClave();
    const iv    = randomBytes(this.IV_BYTES);

    const cipher = createCipheriv(this.algoritmo, clave, iv);
    const cifrado = Buffer.concat([cipher.update(datos), cipher.final()]);
    const tag     = cipher.getAuthTag();

    // Empaquetamos: IV + Tag + Ciphertext
    const resultado = Buffer.concat([iv, tag, cifrado]);
    return resultado.toString('base64');
  }

  /**
   * Descifra un string producido por `cifrar()`.
   */
  descifrar(datosBase64: string): Buffer {
    const clave  = this.obtenerClave();
    const buffer = Buffer.from(datosBase64, 'base64');

    const iv      = buffer.subarray(0, this.IV_BYTES);
    const tag     = buffer.subarray(this.IV_BYTES, this.IV_BYTES + this.TAG_BYTES);
    const cifrado = buffer.subarray(this.IV_BYTES + this.TAG_BYTES);

    const decipher = createDecipheriv(this.algoritmo, clave, iv);
    decipher.setAuthTag(tag);

    return Buffer.concat([decipher.update(cifrado), decipher.final()]);
  }

  /**
   * Convierte un archivo de imagen a base64 y lo cifra.
   * Listo para incluirse en el campo `fotos[]` del payload.
   */
  cifrarFoto(imagenBuffer: Buffer): string {
    return this.cifrar(imagenBuffer);
  }

  /**
   * Convierte una huella dactilar a base64 y la cifra.
   * Listo para incluirse en el objeto `huellas` del payload.
   */
  cifrarHuella(huellaBuffer: Buffer): string {
    return this.cifrar(huellaBuffer);
  }

  /**
   * Prepara el objeto completo de huellas con las etiquetas del Anexo 4.
   * Solo incluye las huellas disponibles (las faltantes se omiten).
   */
  prepararHuellas(mapa: Partial<Record<EtiquetaHuella, Buffer>>): Record<string, string> {
    const resultado: Record<string, string> = {};

    for (const [etiqueta, buffer] of Object.entries(mapa)) {
      if (buffer) {
        resultado[etiqueta] = this.cifrarHuella(buffer);
      }
    }

    return resultado;
  }

  private obtenerClave(): Buffer {
    const claveStr = this.config.get<string>('PUI_BIOMETRICO_KEY');

    if (!claveStr) {
      throw new Error('PUI_BIOMETRICO_KEY no está configurada');
    }

    const claveBuffer = Buffer.from(claveStr, 'utf-8');

    if (claveBuffer.length !== 32) {
      throw new Error(
        `PUI_BIOMETRICO_KEY debe tener exactamente 32 bytes (actual: ${claveBuffer.length})`
      );
    }

    return claveBuffer;
  }
}

// Etiquetas válidas del Anexo 4
export type EtiquetaHuella =
  | 'rone'   // Pulgar derecho
  | 'rtwo'   // Índice derecho
  | 'rthree' // Medio derecho
  | 'rfour'  // Anular derecho
  | 'rfive'  // Meñique derecho
  | 'lone'   // Pulgar izquierdo
  | 'ltwo'   // Índice izquierdo
  | 'lthree' // Medio izquierdo
  | 'lfour'  // Anular izquierdo
  | 'lfive'  // Meñique izquierdo
  | 'rpalm'  // Palma derecha
  | 'lpalm'; // Palma izquierda
```

---

## 2. Ejemplo de uso en BusquedaService

```typescript
// Dentro de busqueda.service.ts — al preparar el payload de notificación

import { BiometricoService } from '../common/crypto/biometrico.service';
import * as fs from 'fs';

// Ejemplo: cifrar una foto desde disco
const fotoBuffer = fs.readFileSync('/ruta/a/foto.jpg');
const fotoCifrada = this.biometrico.cifrarFoto(fotoBuffer);

// Ejemplo: cifrar múltiples huellas
const huellasCifradas = this.biometrico.prepararHuellas({
  rone:  fs.readFileSync('/ruta/pulgar-derecho.wsq'),
  rtwo:  fs.readFileSync('/ruta/indice-derecho.wsq'),
  // Omitir las que no están disponibles
});

// Incluir en el payload
const payload: NotificarCoincidenciaDto = {
  curp: reporte.curp,
  id: reporte.id,
  // ...otros campos...
  fotos: [fotoCifrada],
  formato_fotos: 'jpg',
  huellas: huellasCifradas,
  formato_huellas: 'wsq',
  fase_busqueda: '1',
};
```

---

## 3. Tabla de etiquetas de huellas (Anexo 4)

| Etiqueta | Dedo |
|---|---|
| `rone` | Pulgar derecho |
| `rtwo` | Índice derecho |
| `rthree` | Medio derecho |
| `rfour` | Anular derecho |
| `rfive` | Meñique derecho |
| `lone` | Pulgar izquierdo |
| `ltwo` | Índice izquierdo |
| `lthree` | Medio izquierdo |
| `lfour` | Anular izquierdo |
| `lfive` | Meñique izquierdo |
| `rpalm` | Palma derecha |
| `lpalm` | Palma izquierda |

---

## 4. Requisitos de calidad biométrica

| Tipo | Resolución mínima | Escala de grises | Formato |
|---|---|---|---|
| Fotos | 300 ppi | No requerida | jpg, png, bmp |
| Huellas | 500 ppi | 8 bits | wsq (recomendado) |

**Nota legal del manual:** La PUI no almacena biométricos permanentemente. Los datos quedan bajo custodia de la institución diversa.
