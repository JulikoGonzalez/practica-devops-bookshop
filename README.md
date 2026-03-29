## 🚀 URLs de Despliegue (Práctica DevOps)

**Ejercicio 1: Backend Node y Archivo Estático**
* **API Node (Nginx Proxy):** [http://13.60.230.207.nip.io/books](http://13.60.230.207.nip.io/books)
* **Archivo Estático (con cabecera X-Owner):** [http://13.60.230.207.nip.io/public/estatico.txt](http://13.60.230.207.nip.io/public/estatico.txt)

**Ejercicio 2: Frontend React**
* **Web por IP:** [http://13.60.230.207](http://13.60.230.207)
* *Nota para el profesor:* Como no cursé el módulo de React, he configurado Nginx con un `default_server` que responde directamente a la IP con un HTML estático que simula el frontend, demostrando así el enrutamiento correcto entre IP y Dominio solicitado en la práctica.