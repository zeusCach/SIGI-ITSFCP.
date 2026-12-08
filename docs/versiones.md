# Ramas y versiones

- **main** contiene las entregas estables que estén listas para revisión. Las versiones demostrables se pueden identificar con etiquetas, por ejemplo v0.1.0.
- **develop** integra los incrementos verificados mientras se prepara una entrega.
- **feature/** agrupa cambios acotados. La rama inicial es feature/arquitectura-inicial. Las siguientes ramas salen de develop y vuelven mediante una solicitud de cambios.
- **fix/** agrupa correcciones. Parte de la rama donde existe el problema y vuelve a esa rama.

Antes de integrar un incremento, revisa el diff, compila la PWA y prueba el recorrido afectado. Cuando una entrega esté lista para el asesor, abre una solicitud de develop hacia main. La aprobación de la residencia y la publicación de un despliegue se tratan como decisiones del proyecto.
