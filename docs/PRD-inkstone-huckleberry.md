# PRD — Inkstone / Huckleberry
Fecha: 2026-12-12. Autor: Muse con Jairo.

## Objetivo
Generar inteligencia que ayude a los negocios a ser exitosos. La memoria es la base del conocimiento de cómo se hacen las cosas: errores, correcciones, decisiones.

## Problema
- Agentes en una Mac solar: si se apaga, el equipo queda fuera (Katak, Valle Alegre, 2026-12-11).
- Costo API ~$180/mes OpenRouter, bootstraps caros por agente.
- Inkstone Mac 3.2GB, ~200k chunks escritos directo por agentes sin destilar; dreaming roto por operación (disco, ENOBUFS, servicio OpenCode caído), wiki nunca generada.
- Cada persona entra por su plataforma favorita (Katak ChatGPT, Frida WhatsApp, Jairo Discord, otros Slack); nadie compartirá su chat completo.

## Principios
1. Un cerebro por negocio, muchos puntos de entrada.
2. Cosecha en vivo: decisiones se escriben destiladas en la sesión de cada quien; nunca se cosechan chats completos ajenos.
3. Consolidación nocturna central: dreaming + wiki para máquinas.
4. Autonomía: datos y criterios del dueño (Inkstone + repo git); worker intercambiable en suscripción.
5. Negocios nunca se mezclan: base, namespace y token por negocio.
6. Lo no registrado en repo/Inkstone no sucedió: audit log total.

## Arquitectura
- Crudo: sesiones archivadas en infraestructura del dueño (Kimaki/Discord 8,449 hilos, OpenCode, Muse export diario, ChatGPT export). Fuente para redestilar.
- Inkstone: Turso por negocio, MCP HTTP en Vercel, token por usuario/plataforma con alcance namespace, audit log lectura/escritura. Búsqueda híbrida exacta+FTS+vector.
- Wiki: repo git por negocio, páginas cortas para IA, regeneradas por dreaming, diff/rollback.
- Dreaming: worker suscripción (agy remoto, Codex, Claude). Destila, consolida, contradicciones, decay, wiki, reporte de huecos.
- Determinista: Vercel cron/webhooks, monitores, gates aprobación, envíos, registros. Sin LLM.
- Gates: Kimaki/Discord y hooks = mecánico; GPT personalizado e instrucciones Muse = honor, compensado con dreaming y canales compartidos.
- Roles no agentes: Skye/Quotzal/Shipra como SOPs versionados; cualquier worker los ejecuta.
- Respaldo: nube fuente de verdad, bajada programada a MAC offload, Qwen local fallback offline. Nunca borrar caches de la Mac.

## Requisitos funcionales
- RF1 Consultar Inkstone antes de actuar; escribir de vuelta lo durable, una entrada por vez, fechada, atribuida, namespace correcto.
- RF2 Frontera negocio/personal; duda va a review del propio usuario.
- RF3 Taxonomía cerrada por negocio con SOP de namespaces.
- RF4 Audit log: quién, qué, cuándo, plataforma.
- RF5 Dreaming nocturno con checklist y segunda pasada contra crudo.
- RF6 Wiki regenerada; agente despierta leyendo wiki, baja a Inkstone por detalle.
- RF7 Aprobación humana para envíos, precios, compromisos; envío uno por uno con guard; registro inmediato verificado.
- RF8 Migración sin dual-master: sombra, delta por hash, cutover con ventana corta, Mac respaldo.

## No objetivos
- No agentes permanentes quemando API 24/7.
- No cosechar chats personales completos.
- No wiki para humanos; es bootstrap para IA.

## Métricas
Prospectos contestados el mismo día, cotizaciones correctas a la primera, operación con Mac apagada 72h, costo mensual vs $180 API, entradas cosechadas por usuario/semana, huecos detectados por dreaming.

## Fases
1. Teyoapa: delta, audit log, cutover. Prueba patrón completo.
2. NGX: base Turso, token Katak, repo con SOPs, Zoho MCP.
3. Dreaming reparado: backlog por lotes, wiki v1.
4. Una semana limpia; empaque Huckleberry vendible, piloto Hickory.
