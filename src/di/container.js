// src/di/container.js
// Infraestructura
import { FirebaseCierreRepository }  from '../infrastructure/adapters/firebase/FirebaseCierreRepository';
import { FirebaseAuthRepository }    from '../infrastructure/adapters/firebase/FirebaseAuthRepository';
import { ImgBBStorageRepository }      from '../infrastructure/adapters/storage/ImgBBStorageRepository';

// Casos de uso (conectan puertos API con puertos SPI)
import { CierreUseCase } from '../domain/usecases/CierreUseCase';
import { AuthUseCase }   from '../domain/usecases/AuthUseCase';

// Instancias únicas (singleton)
const cierreRepo  = new FirebaseCierreRepository();
const authRepo    = new FirebaseAuthRepository();
const storageRepo = new ImgBBStorageRepository();

export const cierreService = new CierreUseCase(cierreRepo, storageRepo);
export const authService   = new AuthUseCase(authRepo);