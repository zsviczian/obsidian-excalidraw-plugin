import { DEVICE, FRONTMATTER_KEYS, CJK_FONTS } from "src/constants/constants";
import {
  TAG_AUTOEXPORT,
  TAG_MDREADINGMODE,
  TAG_PDFEXPORT,
} from "src/constants/constSettingsTags";
import { URLs } from "src/constants/safeUrls";
import {
  labelALT,
  labelCTRL,
  labelMETA,
  labelSHIFT,
} from "src/utils/modifierKeyLabels";

declare const PLUGIN_VERSION: string;

// Español
export default {
  // Visual Resources and Thinking Frameworks
  VR_INSERT_SELECTED: "Insertar selección en el dibujo",
  VR_HAS_NAMED_FRAMES: "Tiene marcos con nombre",
  VR_HAS_NAMED_FRAMES_DESC: "Encuentra dibujos con marcos con nombre guardados con Excalidraw 2.29.4 o posterior.",
  VR_FILTER_DONE: "Listo",
  VR_FRAME_SEARCH_RULES: "Reglas de búsqueda de marcos",
  VR_COPY_PROMPT_DESC: "Copia instrucciones para crear reglas de detección con un asistente de IA.",
  VR_PROMPT_COPIED: "Instrucciones copiadas.",
  VR_RULES_DESC: "Usa expresiones regulares sin distinción de mayúsculas. Captura la palabra clave con un grupo como (.+).",
  VR_RULE_POSITION: "Regla {CURRENT} / {TOTAL}",
  VR_TEST_PATH: "Buscar un archivo de ejemplo por nombre o ruta",
  VR_EXCLUSIONS_DESC: "Rutas de la bóveda separadas por comas o saltos de línea.",
  VR_RULE_ADVANCED: "Condiciones avanzadas",
  VR_NO_LIMIT: "Sin límite",
  VR_TRANSPARENT: "Transparente",
  VR_BROWSE_FRAMES: "Explorar marcos con nombre",
  VR_ICON_GROUPS: "Grupos de iconos de la bóveda",
  VR_DRAWING_GROUPS: "Grupos de dibujos",
  VR_FRAME_GROUPS: "Grupos de marcos dentro de los dibujos",
  VR_INSERT_TARGET: "Insertar en {TITLE}",
  VR_INSERT_NOTE: "Insertar en la nota",
  VR_INSERT_CANVAS: "Añadir a Canvas",
  VR_SVG_OPTIONS: "Opciones de trazos SVG",
  VR_SVG_PROPERTY: "Propiedad del enlace al original",
  VR_KPLEX_DIRECTION: "Dirección del dibujo al SVG",
  VR_KPLEX_FIELD: "Campo de relación de K-Plex",
  VR_KPLEX_CHOOSE: "Elegir un campo de relación",
  VR_REL_PARENT: "Padre",
  VR_REL_CHILD: "Hijo",
  VR_REL_LEFT: "Amigo izquierdo",
  VR_REL_RIGHT: "Amigo derecho",
  VR_TITLE: "Gestor de recursos visuales",
  VR_SEARCH: "Buscar recursos visuales",
  VR_FILTER: "Filtrar recursos",
  VR_COLLECTIONS: "Colecciones",
  VR_POPOUT: "Mover entre barra lateral y ventana",
  VR_HELP: "Ayuda de Recursos visuales",
  VR_HELP_TEXT: "Busca por título, ruta o nombre de marco. Usa las flechas para navegar y Entrar para insertar. En el escritorio, haz doble clic para abrir un archivo o arrástralo al dibujo para insertarlo. Organiza favoritos y listas desde sus menús.",
  VR_SETTINGS: "Ajustes del Gestor de recursos visuales",
  VR_LAYOUT: "Alternar cuadrícula y lista",
  VR_SELECT_ALL_FILTERS: "Seleccionar todo",
  VR_SELECT_NO_FILTERS: "Deseleccionar todo",
  VR_EXIT_SELECTION: "Salir del modo de selección",
  VR_SELECTION_COUNT: "{COUNT} seleccionados",
  VR_RESIZE_FRAMES: "Cambiar el tamaño de la galería y los marcos",
  VR_SELECT: "Seleccionar varios recursos",
  VR_SELECTED_ACTIONS: "Acciones para los recursos seleccionados",
  VR_BACK: "Volver a los recursos",
  VR_ALL: "Todos los recursos",
  VR_FAVORITES: "Favoritos",
  VR_NEW_COLLECTION: "Nueva colección",
  VR_RENAME: "Cambiar nombre",
  VR_DELETE_COLLECTION: "Eliminar colección",
  VR_ADD_FILE: "Añadir archivo de la bóveda",
  VR_ICON: "Iconos de la bóveda",
  VR_LUCIDE: "Iconos de Lucide",
  VR_ICON_LIBRARY: "Biblioteca de iconos",
  VR_IMAGE: "Imágenes",
  VR_DRAWING: "Dibujos",
  VR_FRAME: "Marcos con nombre",
  VR_MARKER_FRAME: "Marcos marcadores",
  VR_NOTE: "Notas",
  VR_STENCIL: "Plantillas de biblioteca",
  VR_FRAMEWORKS: "Marcos de pensamiento",
  VR_ACTIONS: "Acciones del recurso",
  VR_RESOURCE_INFO: "Información del recurso",
  VR_INSERT: "Insertar en el dibujo",
  VR_INSERT_SVG: "Insertar SVG enlazado",
  VR_INSERT_STROKES: "Insertar como trazos editables",
  VR_SVG_RETAIN_LINK: "Vincular el SVG original en las propiedades del dibujo",
  VR_OPEN_SOURCE: "Abrir en una pestaña nueva",
  VR_REVEAL: "Mostrar en el explorador de archivos",
  VR_REVEAL_SYSTEM: "Mostrar en el explorador del sistema",
  VR_REVEAL_LIBRARY: "Mostrar la biblioteca en el explorador de archivos",
  VR_REVEAL_LIBRARY_SYSTEM: "Mostrar la biblioteca en el explorador del sistema",
  VR_DEFAULT_LIBRARY: "Biblioteca predeterminada",
  VR_MANAGE_LIBRARIES: "Gestionar bibliotecas de plantillas",
  VR_MOVE_LIBRARY: "Mover a otra biblioteca",
  VR_CREATE_LIBRARY: "Crear biblioteca",
  VR_DELETE_LIBRARY: "Eliminar biblioteca",
  VR_MOVE_AND_DELETE: "Mover elementos y eliminar biblioteca",
  VR_LEGACY_LIBRARY: "Activa el almacenamiento de plantillas en la bóveda para gestionar varias bibliotecas.",
  VR_LIBRARY_STORAGE: "Abrir los ajustes de almacenamiento de plantillas",
  VR_DISCOVERY: "Reglas de búsqueda",
  VR_RULE: "Nueva regla",
  VR_ADD_RULE: "Añadir regla",
  VR_COPY_PROMPT: "Copiar instrucciones para IA",
  VR_PROMPT: "Ayúdame a crear reglas de Recursos visuales con rutas de ejemplo. Selecciona Iconos, Dibujos o Marcos. Cada criterio de una regla debe coincidir. Basta con que coincida una regla. Usa una expresión regular de JavaScript sin distinción de mayúsculas, con un grupo de captura para la palabra clave, como ^icon - (.+)$. Puedes añadir ruta, extensiones, tamaño máximo en KB, propiedad o etiqueta y tipo de marco. Explica los resultados con ejemplos.",
  VR_TEST: "Probar filtros",
  VR_EXCLUSIONS: "Carpetas excluidas",
  VR_ICON_WIDTH: "Anchura predeterminada del icono",
  VR_THUMB_SIZE: "Tamaño de miniatura",
  VR_LIGHT_BG: "Fondo de miniaturas en modo claro",
  VR_DARK_BG: "Fondo de miniaturas en modo oscuro",
  VR_SAVE: "Guardar",
  VR_DELETE: "Eliminar",
  VR_DELETE_RESOURCES_CONFIRM: "¿Eliminar los recursos de la lista?",
  VR_NAME: "Nombre",
  VR_PATTERN: "Expresión regular del nombre o título",
  VR_FOLDER_PATTERN: "Expresión regular de la ruta",
  VR_EXTENSIONS: "Extensiones de archivo",
  VR_MAX_KB: "Tamaño máximo (KB)",
  VR_PROPERTY: "Propiedad del documento o campo de etiquetas",
  VR_PROPERTY_VALUE: "Valor de la propiedad",
  VR_FRAME_TYPE: "Tipo de marco",
  VR_RULE_ERROR: "Revisa los nombres y las expresiones regulares.",
  VR_LOADING: "Cargando recursos…",
  VR_NO_DRAWING: "Selecciona un dibujo, una nota o un Canvas editable para insertar recursos.",
  VR_EMPTY: "No se encontraron recursos",
  VR_ACTION_FAILED: "No se pudo completar la acción.",
  VR_INSERT_FAILED: "No se pudo insertar el recurso visual.",
  VR_NEW_WITH_FRAMEWORK: "Crear dibujo con un marco de pensamiento",
  VR_FRAMEWORK_FOLDER: "Carpeta de marcos de pensamiento",
  VR_FRAMEWORK_FOLDER_DESC: "Déjalo en blanco para usar Frameworks dentro de tu carpeta de Excalidraw.",
  VR_PROMPT_ON_BLANK: "Ofrecer marcos de pensamiento al crear un dibujo",
  VR_DONT_SHOW: "No ofrecer marcos de pensamiento en dibujos nuevos",
  VR_EMPTY_CANVAS: "Lienzo vacío",
  VR_UNNAMED_FRAMEWORK: "Marco sin nombre",
  VR_FRAMEWORK_LIBRARY: "Biblioteca de marcos de pensamiento",
  VR_BROWSE_FRAMEWORK_LIBRARIES: "Explorar bibliotecas de marcos de pensamiento",
  VR_FRAMEWORK_FIRST_RUN: "Descarga marcos editables para empezar.",
  VR_FRAMEWORK_LIBRARY_PATH: "Las bibliotecas seleccionadas se guardan en {FOLDER}.",
  VR_FRAMEWORK_LIBRARY_LOADING: "Cargando bibliotecas de marcos…",
  VR_FRAMEWORK_LIBRARY_LOAD_FAILED: "No se pudo cargar el catálogo de marcos.",
  VR_FRAMEWORK_LIBRARY_EMPTY: "No hay bibliotecas de marcos disponibles.",
  VR_FRAMEWORK_RETRY: "Volver a intentar",
  VR_FRAMEWORK_DOWNLOAD_AVAILABLE: "Disponible para descargar",
  VR_FRAMEWORK_UPDATE_AVAILABLE: "Actualización disponible",
  VR_FRAMEWORK_UPDATES_AVAILABLE: "Biblioteca de marcos de pensamiento (actualizaciones disponibles)",
  VR_FRAMEWORK_LOCAL_COPY: "Copia local",
  VR_FRAMEWORK_APPLY_SELECTED: "Descargar o actualizar la selección",
  VR_FRAMEWORK_INSTALLING: "Descargando las bibliotecas seleccionadas…",
  VR_FRAMEWORK_INSTALL_FAILED: "No se pudo descargar {FILES}.",
  VR_REPLACE_FRAMEWORK: "¿Sustituir la biblioteca de marcos modificada?",
  VR_REPLACE_FRAMEWORK_ACTION: "Sustituir biblioteca",

  // RankMessage.ts
  RANK_MESSAGE_TITLE: "¡Enhorabuena, noble caballero!",
  RANK_MESSAGE_BODY: "¡Tienes {{filecount}} dibujos de Excalidraw en tu bóveda y has conseguido un nuevo rango: **{{rank}}**! ¡Tu nuevo título es **{{title}}**!\n\nHe dedicado más de 5 años a desarrollar este complemento. Si valoras mi trabajo, considera apoyarme en [Ko-Fi]({{koFiUrl}}) o unirte al próximo grupo de [Visual Thinking Workshop]({{workshopUrl}}).",
  RANK_MESSAGE_BRONZE: "Bronce",
  RANK_MESSAGE_BRONZE_TITLE: "Aprendiz de apuntes visuales",
  RANK_MESSAGE_SILVER: "Plata",
  RANK_MESSAGE_SILVER_TITLE: "Campeón del pensamiento espacial",
  RANK_MESSAGE_GOLD: "Oro",
  RANK_MESSAGE_GOLD_TITLE: "Héroe de las notas visuales",
  RANK_MESSAGE_PLATINUM: "Platino",
  RANK_MESSAGE_PLATINUM_TITLE: "Leyenda del pensamiento visual",

  SHOW_RIBBON_ICON_NAME: "Mostrar el icono de Excalidraw en la cinta izquierda",
  SHOW_NEW_DRAWING_EMPTY_TAB_NAME: "Mostrar Nuevo dibujo en las pestañas vacías",
  SHOW_NEW_DRAWING_EMPTY_TAB_DESC: "Añade una acción junto a Nueva nota usando los ajustes de carpeta, formato de archivo y plantilla del dibujo.",
  NEW_DRAWING_EMPTY_TAB: "Nuevo dibujo",

  PREVIEW_VIEW_HELP: "Crea vistas añadiendo marcos o marcos marcadores al dibujo de origen y asignándoles un nombre. Cambia el nombre predeterminado «Frame».",
  PREVIEW_OUTER_PADDING: "Margen exterior",
  EMBED_AREA_SETTINGS: "Ajustes del área",
  PREVIEW_AREA_EXPANSION: "Ampliación del área",
  PREVIEW_PADDING_HELP: "Añadir margen.",
  PREVIEW_AREA_HELP: "Incluir más del entorno",
  CLIPPED_AREA: "Área recortada",
  CLIPPED_AREA_SHOW_SHAPE: "Mostrar la forma de referencia",
  CLIPPED_AREA_PADDING_HELP: "Amplía el contorno de recorte para mostrar más del dibujo",
  COPY_IMAGE_REFERENCE: "Copiar referencia de imagen",
  COPY_REFERENCE_KIND: "Tipo de referencia",
  COPY_REFERENCE_ELEMENT: "Elemento",
  COPY_REFERENCE_AREA: "Área",
  COPY_REFERENCE_GROUP: "Grupo",
  COPY_REFERENCE_FRAME: "Marco",
  COPY_REFERENCE_CLIPPED_FRAME: "Marco recortado",
  COPY_REFERENCE_ALIAS: "Alias",
  COPY_REFERENCE_CODE: "Vista previa de Markdown",
  COPY_REFERENCE_IMAGE: "Vista previa de imagen",
  COPY_REFERENCE_LOADING: "Generando vista previa…",
  COPY_REFERENCE_UNAVAILABLE: "No hay una vista previa del dibujo para esta referencia",
  COPY_REFERENCE_LINK_ACTION: "Copiar enlace",
  COPY_REFERENCE_EMBED_ACTION: "Copiar incrustación",
  INSERT_LINK_TO_ELEMENT_AREA_CLIPPED: "Copiar un enlace de área recortada para la forma seleccionada",
  PREVIEW_CONFIGURE: "Configurar vista previa del dibujo",
  PREVIEW_CONFIGURE_HELP: "Elige la vista, el margen y el tamaño original. Si el dibujo aparece varias veces, podrás elegir qué imágenes actualizar.",
  PREVIEW_VIEW: "Vista",
  PREVIEW_ANCHOR: "Anclar al tamaño original (100%)",
  PREVIEW_ANCHOR_HELP: "Sigue las dimensiones del origen y desactiva el cambio de tamaño manual.",
  PREVIEW_SHARED_TITLE: "¿Cambiar esta imagen o todas las copias?",
  PREVIEW_SHARED_HELP: "«{drawing}» aparece en {count} imágenes de esta escena. ¿Aplicar los cambios a todas?",
  PREVIEW_ALL: "Las {count} imágenes",
  PREVIEW_ONLY: "Solo esta imagen",
  PREVIEW_APPLY: "Aplicar",
  PREVIEW_CURRENT: "Referencia actual",
  FRAME_NAVIGATE: "Ir al marco",
  FRAME_PICK: "Elegir marco",
  EMBED_CLIP_TO_FRAME: "Recortar al marco",
  EMBED_REFERENCE_FRAME_BY_NAME: "Usar el nombre del marco",
  FRAME_DEFAULT: "Miniatura predeterminada",
  FRAME_WHOLE: "Escena completa",
  FRAME_UNNAMED: "Marco sin nombre",
  FRAME_UNNAMED_MARKER: "Marco marcador sin nombre",
  FRAME_SET_THUMBNAIL: "Usar como miniatura del dibujo",
  FRAME_CLEAR_THUMBNAIL: "Quitar miniatura del dibujo",
  FRAME_THUMBNAIL_HELP: "Usa este marco en las vistas previas. Su nombre se guarda en la propiedad excalidraw-thumbnail del documento.",
  FRAME_NEEDS_NAME: "Asigna primero un nombre único a este marco.",
  FRAME_RENAME_POLICY: "Al renombrar el marco de la miniatura",
  FRAME_RENAME_DESC: "Elige si se actualiza la propiedad excalidraw-thumbnail cuando se renombra su marco.",
  FRAME_RENAME_UNSET: "Preguntar al renombrar por primera vez",
  FRAME_RENAME_ALWAYS: "Actualizar siempre la propiedad de miniatura",
  FRAME_RENAME_ASK: "Preguntar cada vez",
  FRAME_RENAME_NEVER: "No hacer nada",
  FRAME_RENAME_CONFIRM: "¿Actualizar la propiedad de miniatura con el nuevo nombre del marco?",
  // Drawing embed controls (#3036)
  EMBED_OPEN_MODIFIER: "{keys}+clic: {action}",
  EMBED_ACTIONS: "Acciones del dibujo incrustado",
  EMBED_TOOLBAR_NAME: "Mostrar la barra de herramientas de los dibujos incrustados",
  EMBED_TOOLBAR_DESC: "Muestra las acciones de los dibujos incrustados en notas Markdown en la vista de lectura y la vista previa en vivo.",
  EMBED_ADJUST_PADDING: "Ajustar el margen",
  EMBED_RESET_PADDING: "Usar el margen predeterminado",
  EMBED_OPEN_DRAWING: "Abrir dibujo",
  EMBED_EDIT_SOURCE: "Editar sintaxis de la inserción",
  EMBED_RESET_SIZE: "Restablecer tamaño",
  EMBED_RESIZE: "Cambiar el tamaño del dibujo. Usa las flechas para ajustar, Inicio para restablecer o Escape para cancelar.",
  EMBED_SOURCE_CHANGED: "Esta inserción ha cambiado. Espera a que se actualice la vista previa y vuelve a intentarlo.",
  EMBED_PREVIEW_TITLE: "Vista previa del dibujo",
  EMBED_PREVIEW_ZOOM_OUT: "Alejar",
  EMBED_PREVIEW_ZOOM_IN: "Acercar",
  EMBED_PREVIEW_FIT: "Ajustar vista previa",
  EMBED_PREVIEW_CLOSE: "Cerrar vista previa",
  EMBED_PREVIEW_PAN: "Vista previa del dibujo. Arrastra para desplazar. Usa + o - para el zoom, 0 para ajustar o Escape para cerrar.",
  EMBED_PREVIEW_LOADING: "Cargando vista previa…",
  EMBED_PREVIEW_FAILED: "No se pudo cargar la vista previa del dibujo.",

  // Native CLI and agent discovery
  CLI_HELP: "Mostrar instrucciones de CLI y agentes",
  CLI_COPY_SKILL: "Copiar instrucciones para agentes",
  CLI_AGENT_INSTRUCTIONS: `Lee: ${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_CLI}\n\n<<instrucciones del usuario>>`,
  CLI_DESCRIPTION: "CLI nativa de Excalidraw",
  CLI_COPY_SELECTION: "Copiar elementos seleccionados para el agente",
  CLI_COPY_SELECTION_ERROR: "No se pudieron copiar los elementos seleccionados. Selecciona menos elementos e inténtalo de nuevo.",

  // Sugester
  SELECT_FILE_TO_INSERT: "Selecciona un archivo para insertar",
  // main.ts
  SETTINGS_DATA_INVALID:
    "Excalidraw está esperando un archivo data.json válido. Los cambios no se guardarán hasta que se restaure el archivo o reinicies Obsidian y elijas Restablecer valores predeterminados.",
  SETTINGS_DATA_REPAIRED_FROM_MEMORY:
    "Se recibió y rechazó un archivo de configuración de Excalidraw vacío o ilegible. La configuración activa se volvió a guardar para reparar data.json.",
  SETTINGS_DATA_RECOVERED:
    "El archivo data.json de Excalidraw estaba vacío o no se podía leer. La última configuración válida se restauró automáticamente.",
  SETTINGS_RECOVERY_MISSING_TITLE:
    "Falta el archivo de configuración de Excalidraw",
  SETTINGS_RECOVERY_MISSING_DESC:
    "Existe una copia válida de la configuración en este dispositivo. Restaura la copia o restablece Excalidraw a los valores de fábrica. Al cerrar este mensaje se restaurará la copia.",
  SETTINGS_RECOVERY_CORRUPT_TITLE:
    "El archivo de configuración de Excalidraw está dañado",
  SETTINGS_RECOVERY_CORRUPT_DESC:
    "El archivo está vacío o no se puede leer y no hay una copia de recuperación en este dispositivo. Restablece Excalidraw a los valores de fábrica o deja el archivo sin cambios mientras restauras un data.json válido desde otra fuente. Al cerrar este mensaje se esperará un archivo de reemplazo.",
  SETTINGS_RECOVERY_RESTORE_BACKUP: "Restaurar copia",
  SETTINGS_RECOVERY_RESET_DEFAULTS: "Restablecer valores predeterminados",
  SETTINGS_RECOVERY_WAIT_FOR_FILE: "Esperar archivo restaurado",
  CONVERT_URL_TO_FILE: "Guardar imagen desde el URL en un archivo local",
  UNZIP_CURRENT_FILE: "Descomprimir el archivo Excalidraw actual",
  PUBLISH_SVG_CHECK:
    "Obsidian Publish: Buscar exportaciones SVG y PNG desactualizadas",
  EMBEDDABLE_PROPERTIES: "Propiedades de Elementos Incrustados",
  EMBEDDABLE_RELATIVE_ZOOM:
    "Escalar Elementos Incrustados seleccionados al 100% con respecto al zoom actual del lienzo",
  OPEN_IMAGE_SOURCE: "Abrir bosquejo de Excalidraw",
  OPEN_AS_EXCALIDRAW: "Abrir como bosquejo de Excalidraw",
  TOGGLE_MODE: "Alternar entre modo Excalidraw y Markdown",
  DUPLICATE_IMAGE: "Duplicar imagen seleccionada con un ID de imagen diferente",
  CONVERT_NOTE_TO_EXCALIDRAW:
    "Convertir nota markdown en un bosquejo de Excalidraw",
  CONVERT_EXCALIDRAW: "Convertir archivos *.excalidraw al formato *.md ",
  CREATE_NEW: "Nuevo Bosquejo",
  CONVERT_FILE_KEEP_EXT: "*.excalidraw => *.excalidraw.md",
  CONVERT_FILE_REPLACE_EXT: "*.excalidraw => *.md (compatibilidad con Logseq)",
  DOWNLOAD_LIBRARY:
    "Exportar librería de plantillas como archivo *.excalidrawlib",
  LIBRARY_MIGRATION_TITLE: "Mover la biblioteca de Excalidraw a la bóveda",
  LIBRARY_MIGRATION_DESC:
    "Excalidraw puede guardar la biblioteca en un archivo de la bóveda en lugar de data.json. Esto hace más estable el guardado. Los elementos existentes se combinarán con el archivo local seleccionado y también se cargarán los archivos *.excalidrawlib copiados en la misma carpeta. Elige «Más tarde» para ocultar este mensaje hasta mañana.",
  LIBRARY_MIGRATION_SYNC_WARNING:
    'Para sincronizar las bibliotecas con Obsidian Sync, activa "Sincronizar todos los demás tipos" en los ajustes de Sync.',
  LIBRARY_MIGRATION_KEEP_DATA_JSON: "Seguir usando data.json",
  LIBRARY_MIGRATION_LATER: "Más tarde",
  LIBRARY_MIGRATION_MIGRATE: "Mover biblioteca",
  LIBRARY_MIGRATION_SUCCESS: "La biblioteca de Excalidraw se movió a la bóveda.",
  LIBRARY_MIGRATION_FAILED:
    "No se pudo mover la biblioteca. La biblioteca original de data.json no se modificó.",
  LIBRARY_FILE_READ_ERROR: "No se pudo leer la biblioteca: {PATH}",
  LIBRARY_STORAGE_NAME: "Almacenamiento de la biblioteca",
  LIBRARY_STORAGE_DESC:
    "Los archivos de la bóveda ofrecen un guardado más estable al mantener la biblioteca fuera de data.json.",
  LIBRARY_STORAGE_VAULT: "Carpeta de la bóveda (recomendado)",
  LIBRARY_STORAGE_DATA_JSON: "data.json del complemento (heredado)",
  LIBRARY_FOLDER_NAME: "Carpeta de bibliotecas",
  LIBRARY_FOLDER_DESC:
    "Carpeta para la biblioteca local y los archivos descargados. Los archivos de biblioteca usan la extensión .excalidrawlib. Para verlos en el explorador de archivos de Obsidian, activa «Mostrar todos los tipos de archivo» en los ajustes de Obsidian.",
  LIBRARY_FILE_NAME: "Nombre del archivo de biblioteca local",
  LIBRARY_FILE_DESC:
    "Nombre de la biblioteca local editable. La extensión se añade automáticamente.",
  LIBRARY_MIGRATE_NOW: "Mover la biblioteca ahora",
  LIBRARY_MIGRATE_NOW_DESC:
    "Mover la biblioteca existente de data.json al archivo configurado en la bóveda.",
  LIBRARY_PATH_MISSING: "Esta ruta no existe actualmente en la bóveda.",
  CREATE_FOLDER: "Crear carpeta",
  CREATE_FOLDER_CONFIRM: "¿Quieres crear la carpeta <b>{PATH}</b>?",
  CREATE_FOLDER_NEVER_MIND: "No importa",
  CREATE_FOLDER_YES: "Sí",
  CREATE_FOLDER_SUCCESS: "Carpeta creada: {PATH}",
  CREATE_FOLDER_FAILED: "No se pudo crear la carpeta: {PATH}",
  CREATE_FOLDER_PATH_IS_FILE:
    "No se puede crear la carpeta porque ya existe un archivo en: {PATH}",
  OPEN_EXISTING_NEW_PANE: "Abrir bosquejo existente - EN UN PANEL NUEVO",
  OPEN_EXISTING_ACTIVE_PANE:
    "Abrir bosquejo existente - EN EL PANEL ACTIVO ACTUAL",
  TRANSCLUDE: "Incrustar un bosquejo",
  TRANSCLUDE_MOST_RECENT: "Incrustar el bosquejo editado más recientemente",
  TOGGLE_LEFTHANDED_MODE: "Alternar modo para zurdos",
  TOGGLE_SPLASHSCREEN: "Mostrar pantalla de bienvenida en bosquejos nuevos",
  FLIP_IMAGE:
    "Abrir el reverso-de-la-nota para la imagen seleccionada en una ventana emergente",
  NEW_IN_NEW_PANE: "Crear nuevo bosquejo - EN UNA VENTANA ADYACENTE",
  NEW_IN_NEW_TAB: "Crear nuevo bosquejo - EN UNA PESTAÑA NUEVA",
  NEW_IN_ACTIVE_PANE: "Crear nuevo bosquejo - EN LA VENTANA ACTIVA ACTUAL",
  NEW_IN_POPOUT_WINDOW: "Crear nuevo bosquejo - EN UNA VENTANA EMERGENTE",
  NEW_IN_NEW_PANE_EMBED:
    "Crear nuevo bosquejo - EN UNA VENTANA ADYACENTE - e incrustar en el documento activo",
  NEW_IN_NEW_TAB_EMBED:
    "Crear nuevo bosquejo - EN UNA PESTAÑA NUEVA - e incrustar en el documento activo",
  NEW_IN_ACTIVE_PANE_EMBED:
    "Crear nuevo bosquejo - EN LA VENTANA ACTIVA ACTUAL - e incrustar en el documento activo",
  NEW_IN_POPOUT_WINDOW_EMBED:
    "Crear nuevo bosquejo - EN UNA VENTANA EMERGENTE - e incrustar en el documento activo",
  TOGGLE_LOCK: "Alternar Elemento de Texto entre edición RAW y VISTA PREVIA",
  DELETE_FILE:
    "Eliminar imagen o archivo Markdown seleccionado de la Bóveda de Obsidian",
  MARKER_FRAME_SHOW: "Mostrar Marker Frames(marcos de marcador)",
  MARKER_FRAME_TITLE_SHOW:
    "Mostrar títulos de Marker Frames(marcos de marcador)",
  COPY_ELEMENT_LINK:
    "Copiar [[enlace]] para el/los elemento(s) seleccionado(s)",
  COPY_DRAWING_LINK: "Copiar ![[enlace incrustado]] de este bosquejo",
  INSERT_LINK_TO_ELEMENT: `Copiar [[enlace]] para el elemento seleccionado al portapapeles. ${labelCTRL()}+CLICK para copiar enlace 'group='. ${labelSHIFT()}+CLICK para copiar enlace 'area='.`,
  INSERT_LINK_TO_ELEMENT_GROUP:
    "Copiar 'group=' ![[enlace]] para el elemento seleccionado al portapapeles.",
  INSERT_LINK_TO_ELEMENT_AREA:
    "Copiar 'area=' ![[enlace]] para el elemento seleccionado al portapapeles.",
  INSERT_LINK_TO_ELEMENT_FRAME:
    "Copiar 'frame=' ![[enlace]] para el elemento seleccionado al portapapeles.",
  INSERT_LINK_TO_ELEMENT_FRAME_CLIPPED:
    "Copiar 'clippedframe=' ![[enlace]] para el elemento seleccionado al portapapeles.",
  INSERT_LINK_TO_ELEMENT_NORMAL:
    "Copiar [[enlace]] para el elemento seleccionado al portapapeles.",
  INSERT_LINK_TO_ELEMENT_ERROR: "Selecciona un solo elemento en la escena",
  INSERT_LINK_TO_ELEMENT_READY:
    "El enlace está LISTO y disponible en el portapapeles",
  INSERT_LINK: "Insertar enlace al archivo",
  INSERT_COMMAND: "Insertar comando de Obsidian como enlace",
  INSERT_IMAGE: "Insertar imagen o bosquejo de Excalidraw desde tu bóveda",
  SVG_IMPORT_ERROR: "No se pudo convertir el SVG",
  SVG_IMPORT_WARNING: "SVG importado con limitaciones:",
  SVG_IMPORT_COMPOSITING: "La opacidad de objetos y grupos superpuestos es aproximada.",
  SVG_IMPORT_STROKE: "Algunos extremos, uniones, escalados o patrones de trazos son aproximados.",
  SVG_IMPORT_UNSUPPORTED: "Se omitieron funciones no compatibles, como imágenes, degradados o recortes.",
  SVG_IMPORT_CSS: "No se admiten CSS avanzado ni hojas de estilo externas.",
  SVG_IMPORT_PAINT: "Los colores SVG no compatibles se aproximaron con el color actual del SVG o con negro.",
  SVG_IMPORT_TEXT: "El texto se importó con las fuentes disponibles. El formato y la posición complejos pueden variar.",
  SVG_IMPORT_VIEWPORT: "No se reproduce el recorte del área de visualización.",
  IMPORT_SVG:
    "Importar un archivo SVG como elementos editables (soporte SVG limitado)",
  IMPORT_SVG_CONTEXTMENU: "Convertir SVG a elementos editables - con limitaciones",
  IMPORT_SVG_AS_ELEMENTS: "Importar SVG como Excalidraw",
  SVG_CONVERT_ELEMENTS: "Convertir a elementos",
  SVG_KEEP_IMAGE: "Mantener imagen SVG",
  MERMAID_SVG_CONVERSION_PROMPT: "Este diagrama es una imagen SVG. ¿Convertirlo en formas y texto editables? Las fuentes, el formato y algunos efectos pueden variar.",
  SVG_CONVERSION_CROP: "Restablece el recorte de la imagen antes de convertirla en elementos.",
  INSERT_MD: "Insertar archivo Markdown desde la bóveda",
  INSERT_MARKDOWN_IMAGE: "Insertar imagen Markdown editable",
  EDIT_MARKDOWN_IMAGE: "Editar imagen Markdown",
  MARKDOWN_IMAGE_SELECT_ERROR: "Selecciona una imagen Markdown e inténtalo de nuevo",
  MARKDOWN_IMAGE_TITLE: "Imagen Markdown",
  MARKDOWN_IMAGE_INSERT_ERROR: "No se pudo insertar la imagen Markdown",
  MARKDOWN_IMAGE_APPEARANCE: "Apariencia",
  MARKDOWN_IMAGE_WIDTH: "Ancho",
  MARKDOWN_IMAGE_WIDTH_DESC: "Ancho del flujo Markdown en unidades del lienzo",
  MARKDOWN_IMAGE_BOTTOM_PADDING: "Relleno inferior",
  MARKDOWN_IMAGE_BOTTOM_PADDING_DESC:
    "Espacio adicional debajo del Markdown renderizado, en píxeles",
  MARKDOWN_IMAGE_FONT: "Fuente",
  MARKDOWN_IMAGE_FONT_COLOR: "Color de fuente",
  MARKDOWN_IMAGE_BORDER: "Borde",
  MARKDOWN_IMAGE_BORDER_COLOR: "Color del borde",
  MARKDOWN_IMAGE_CSS: "CSS",
  MARKDOWN_IMAGE_CSS_DESC:
    "CSS solo para esta imagen Markdown. Copia el SVG de abajo y pide a tu LLM preferido el CSS que necesitas.",
  MARKDOWN_IMAGE_CSS_IMPORTANT_HINT:
    "Si una regla no tiene efecto, añade !important a la declaración.",
  MARKDOWN_IMAGE_CSS_EDITOR_ARIA: "Editor CSS para esta imagen Markdown",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS_EDITOR_ARIA:
    "Editor CSS para Markdown transcluido",
  MARKDOWN_IMAGE_INSERT_CSS_BOILERPLATE:
    "Insertar una plantilla CSS comentada",
  MARKDOWN_IMAGE_COPY_SVG: "Copiar el SVG de la imagen Markdown actual",
  MARKDOWN_IMAGE_SVG_COPIED: "SVG de la imagen Markdown copiado",
  MARKDOWN_IMAGE_SVG_COPY_ERROR:
    "No se pudo copiar el SVG de la imagen Markdown",
  MARKDOWN_IMAGE_TRANSCLUSION_DIFFERENT_STYLE:
    "Usar un estilo diferente para las transclusiones",
  MARKDOWN_IMAGE_TRANSCLUSION_DIFFERENT_STYLE_DESC:
    "Mostrar ajustes de apariencia separados para el Markdown transcluido.",
  MARKDOWN_IMAGE_TRANSCLUSION_APPEARANCE: "Apariencia de la transclusión",
  MARKDOWN_IMAGE_TRANSCLUSION_APPEARANCE_DESC:
    "Al activarlo, estos ajustes se aplican al texto ![[transcluido]] dentro de esta imagen Markdown.",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS: "CSS de transclusión",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS_DESC:
    "Reglas CSS aplicadas solo al Markdown transcluido.",
  MARKDOWN_IMAGE_SET_DEFAULT: "Establecer como predeterminado",
  MARKDOWN_IMAGE_SAVE_DEFAULT_ARIA:
    "Guardar la configuración de apariencia actual como predeterminada",
  MARKDOWN_IMAGE_DEFAULT_SAVED: "Valores predeterminados de imagen Markdown guardados",
  MARKDOWN_IMAGE_RENDER_NOW: "Renderizar ahora",
  MARKDOWN_IMAGE_UPDATING: "Actualizando imagen…",
  MARKDOWN_IMAGE_EXTERNAL_SOURCE: "Fuente Markdown externa",
  MARKDOWN_IMAGE_OPEN_EXTERNAL_SOURCE_NEW_TAB:
    "Abrir la fuente Markdown externa en una pestaña nueva",
  MARKDOWN_IMAGE_MAKE_LOCAL: "Crear copia local",
  MARKDOWN_IMAGE_EXTERNAL_TARGET: "Nota, encabezado o bloque externo",
  MARKDOWN_IMAGE_EXTERNAL_DESC: "Introduce un enlace de Obsidian como fuente externa",
  MARKDOWN_IMAGE_USE_SOURCE: "Usar fuente",
  MARKDOWN_IMAGE_EXTRACT_LOCAL: "Extraer Markdown local a una nota",
  MARKDOWN_IMAGE_EXTRACT: "Extraer a nota",
  MARKDOWN_IMAGE_DUPLICATE_ERROR: "No se pudo duplicar la imagen Markdown",
  MARKDOWN_IMAGE_SELECT_SOURCE: "Selecciona una nota, encabezado o bloque Markdown",
  MARKDOWN_IMAGE_CHANGE_SOURCE_ERROR: "No se pudo cambiar la fuente de la imagen Markdown",
  MARKDOWN_IMAGE_LOCAL_COPY_ERROR: "No se pudo crear una copia Markdown local",
  MARKDOWN_IMAGE_EXTRACT_TITLE: "Extraer imagen Markdown a una nota",
  PROMPT_ERROR_INVALID_FILE_PATH: "Introduce un nombre de archivo y una carpeta de bóveda válidos.",
  FILE_AND_FOLDER_SELECTOR_FOLDER: "Carpeta",
  FILE_AND_FOLDER_SELECTOR_FILENAME: "Nombre del archivo",
  FILE_AND_FOLDER_SELECTOR_EXPORT_TITLE: "Exportar a la bóveda",
  FILE_AND_FOLDER_SELECTOR_EXPORT: "Exportar",
  MARKDOWN_IMAGE_DEFAULT_NOTE: "Imagen Markdown.md",
  MARKDOWN_IMAGE_CREATE_NOTE_ERROR: "No se pudo crear la nota Markdown",
  MARKDOWN_IMAGE_UNKNOWN_ERROR: "Error desconocido",
  MARKDOWN_IMAGE_SOURCE_UNAVAILABLE: "La fuente de la imagen Markdown no está disponible.",
  MARKDOWN_IMAGE_RESERVED_MARKER: "El cuerpo Markdown contiene una línea de marcador reservada.",
  MARKDOWN_IMAGE_EMPTY_PLACEHOLDER: "Empieza a escribir en el editor de imágenes Markdown…",
  MARKDOWN_IMAGE_NO_SELECTION: "Selecciona una imagen Markdown para editarla.",
  MARKDOWN_IMAGE_ATTACHED_TO: "Adjunto a {file}",
  MARKDOWN_IMAGE_FOCUS_OWNER: "Enfocar el documento Excalidraw propietario: {file}",
  MARKDOWN_IMAGE_OWNER_UNAVAILABLE:
    "El documento Excalidraw propietario ya no está disponible.",
  MARKDOWN_IMAGE_RESIZE_EDITOR: "Cambiar el tamaño del editor Markdown",
  CONVERT_EMBEDDABLE_TO_MARKDOWN_IMAGE: "Convertir en imagen Markdown",
  CONVERT_MARKDOWN_IMAGE_TO_EMBEDDABLE: "Convertir en elemento incrustado",
  MARKDOWN_IMAGE_CONVERSION_ERROR: "No se pudo convertir el contenido Markdown.",
  MARKDOWN_IMAGE_H1_WARNING:
    "Una imagen Markdown local solo puede contener un encabezado de nivel 1 al convertirse en elemento incrustado. Debe ser el primer contenido y su nombre debe ser único en el dibujo.",
  MARKDOWN_IMAGE_SECTION_NAME: "Nombre de la sección al final de la nota",
  MARKDOWN_IMAGE_SECTION_NAME_PLACEHOLDER:
    "Introduce un nombre de sección único",
  MARKDOWN_IMAGE_DELETE_TEXT_PROMPT:
    "¿Eliminar el texto Markdown guardado para esta imagen? La imagen se eliminará de la escena en cualquier caso.",
  MARKDOWN_IMAGE_KEEP_TEXT: "Conservar texto Markdown",
  MARKDOWN_IMAGE_DELETE_TEXT: "Eliminar texto Markdown",
  MARKDOWN_IMAGE_REMEMBER_DELETE_CHOICE:
    "Usar esta opción para futuras eliminaciones",
  MARKDOWN_IMAGE_REMEMBER_DELETE_CHOICE_DESC:
    'Restablece “Eliminación de imágenes Markdown locales” a “Preguntar cada vez” en los ajustes del plugin de Excalidraw.',
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_NAME: "Eliminación de imágenes Markdown locales",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_DESC:
    "Elige si al eliminar una imagen Markdown local también se elimina su texto Markdown del reverso de la nota.",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_ASK: "Preguntar cada vez",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_KEEP: "Conservar el texto sin preguntar",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_DELETE: "Eliminar el texto sin preguntar",
  INSERT_PDF: "Insertar archivo PDF desde la bóveda",
  INSERT_LAST_ACTIVE_PDF_PAGE_AS_IMAGE:
    "Insertar última página PDF activa como imagen",
  UNIVERSAL_ADD_FILE: "Insertar CUALQUIER archivo",
  // Compatibility keys consumed by upstream Excalidraw via ExcalidrawPlugin.getLabel().
  // Keep this group in sync across maintained locales.
  // Lucide icon picker
  INSERT_LUCIDE_ICON: "Insertar icono de Lucide",
  LUCIDE_SEARCH: "Buscar iconos",
  LUCIDE_SIZE: "Tamaño del icono",
  LUCIDE_SMALL: "Pequeño (48)",
  LUCIDE_MEDIUM: "Mediano (96)",
  LUCIDE_LARGE: "Grande (192)",
  LUCIDE_PREVIOUS: "Anterior",
  LUCIDE_NEXT: "Siguiente",
  LUCIDE_EMPTY: "No hay iconos coincidentes.",
  LUCIDE_NO_DRAWING: "Selecciona un dibujo editable de Excalidraw para insertar un icono.",
  LUCIDE_APPROXIMATION: "El icono usa una representación nativa aproximada del trazo o la opacidad.",
  LUCIDE_INSERT_FAILED: "No se pudo completar la inserción del icono. Revisa el dibujo y guarda los cambios pendientes antes de reintentar.",
  INSERT_CARD: "Agregar tarjeta al reverso-de-la-nota",
  COMP_IMG: "Imágenes y archivos",
  COMP_IMG_FROM_SYSTEM: "Importar desde el sistema",
  COMP_IMG_ANY_FILE: "Cualquier archivo de la bóveda",
  COMP_IMG_LaTeX: "Fórmula de LaTeX",
  COMP_FRAME: "Acciones de Frame(marco)",
  COMP_FRAME_HINT:
    "Activar/desactivar Marker-Frame (marco de marcador). Marcos de guía para definir diapositivas/áreas de impresión/referencias de imagen. " +
    "Se ocultan en las exportaciones de imágenes y no contienen elementos. Oculta/muestra los marcos desde el menú contextual del lienzo.",
  CONVERT_CARD_TO_FILE: "Mover tarjeta del reverso-de-la-nota a un Archivo",
  ERROR_TRY_AGAIN: "Por favor, inténtalo de nuevo.",
  PASTE_CODEBLOCK: "Pegar un Bloque de Código",
  PASTE_CODEBLOCK_AS: "Pegar bloque de código como",
  PASTE_CODEBLOCK_AS_DESC: "Elige cómo insertar código desde el portapapeles o desde la opción Pegar un Bloque de Código del menú.",
  PASTE_CODEBLOCK_ASK: "Preguntar siempre",
  PASTE_CODEBLOCK_EMBEDDABLE: "Elemento incrustado interactivo",
  PASTE_CODEBLOCK_CHOOSE: "¿Insertar este bloque de código como elemento incrustado interactivo o como imagen Markdown?",
  PASTE_CODEBLOCK_REMEMBER: "Recordar mi elección",
  PASTE_CODEBLOCK_REMEMBER_DESC: "Puedes cambiarlo después en los ajustes de Excalidraw, en Incrustar archivos en Excalidraw.",
  PASTE_CODEBLOCK_LANGUAGE: "Lenguaje del bloque de código",
  PASTE_CODEBLOCK_LANGUAGE_PLACEHOLDER: "javascript, html, python, etc.",
  PASTE_CODEBLOCK_TITLE: "Título del bloque de código",
  PASTE_CODEBLOCK_TITLE_PLACEHOLDER: "Introduce un título o déjalo vacío para usar uno automático",
  PASTE_CODEBLOCK_DEFAULT_TITLE: "Bloque de código",
  INSERT_LATEX: `Insertar fórmula LaTeX (ej. \\binom{n}{k} = \\frac{n!}{k!(n-k)!}).`,
  ENTER_LATEX: "Ingresa una expresión LaTeX válida",
  READ_RELEASE_NOTES: "Leer las notas de la última versión",
  RUN_OCR:
    "OCR de bosquejo completo: Obtener texto de dibujos a mano alzada + imágenes al portapapeles y propiedades de documento",
  RERUN_OCR:
    "Reejecutar OCR de bosquejo completo: Obtener texto de dibujos a mano alzada + imágenes al portapapeles y propiedades de documento",
  RUN_OCR_ELEMENTS:
    "OCR de elementos seleccionados: Obtener texto de dibujos a mano alzada + imágenes al portapapeles",
  TRAY_MODE: "Alternar modo_de_bandeja panel_de_propiedades",
  SEARCH: "Buscar texto en el bosquejo",
  CROP_PAGE: "Recortar y enmascarar página seleccionada",
  CROP_IMAGE: "Recortar y enmascarar imagen",
  ANNOTATE_IMAGE: "Anotar imagen en Excalidraw",
  INSERT_ACTIVE_PDF_PAGE_AS_IMAGE: "Insertar página PDF activa como imagen",
  RESET_IMG_TO_100:
    "Establecer tamaño del elemento de imagen seleccionada al 100% del original",
  RESET_IMG_ASPECT_RATIO:
    "Restablecer relación de aspecto del elemento de imagen seleccionada",
  TEMPORARY_DISABLE_AUTOSAVE:
    "Desactivar autoguardado hasta el próximo inicio de Obsidian (solo haz esto si sabes lo que estás haciendo)",
  TEMPORARY_ENABLE_AUTOSAVE: "Activar autoguardado",
  FONTS_LOADED: "Excalidraw: Fuentes CJK cargadas",
  FONTS_LOAD_ERROR:
    "Excalidraw: No se pudieron encontrar las fuentes CJK en la carpeta assets\n",

  //Prompt.ts
  SELECT_LINK_TO_OPEN: "Selecciona un enlace para abrir",

  //ExcalidrawView.ts
  ERROR_CANT_READ_FILEPATH:
    "Error, no se puede leer la ruta del archivo. Insertando el archivo en su lugar",
  NO_SEARCH_RESULT: "No se encontró ningún elemento coincidente en el bosquejo",
  FORCE_SAVE_ABORTED: "Guardado forzado abortado porque ya se está guardando",
  DRAWING_RELOAD_FAILED:
    "Excalidraw rechazó los datos de dibujo entrantes no válidos. Se conservó el dibujo actualmente abierto en el lienzo. Guárdalo o expórtalo antes de cerrar esta vista y revisa el archivo sincronizado o su historial de versiones.",
  LINKLIST_SECOND_ORDER_LINK: "Enlace de Segundo Orden",
  MARKDOWN_EMBED_CUSTOMIZE_LINK_PROMPT_TITLE:
    "Personalizar el enlace del archivo incrustado",
  MARKDOWN_EMBED_CUSTOMIZE_LINK_PROMPT:
    "¡No agregues [[corchetes]] alrededor del nombre de archivo!<br>" +
    "Para imágenes de páginas_Markdown, sigue este formato al editar tu enlace: <mark>nombre-archivo#^referencia-bloque|ANCHOxALTURAMAX</mark><br>" +
    "Puedes anclar imágenes de Excalidraw al 100% de su tamaño agregando <code>|100%</code> al final del enlace.<br>" +
    "Puedes cambiar la página del PDF cambiando <code>#page=1</code> a <code>#page=2</code>, etc.<br>" +
    "Los valores de recorte de rectángulo de PDF son: <code>left, bottom, right, top</code>. Ej.: <code>#rect=0,0,500,500</code><br>",
  FRAME_CLIPPING_ENABLED: "Renderizado de marcos: Habilitado",
  FRAME_CLIPPING_DISABLED: "Renderizado de marcos: Deshabilitado",
  FRAME_CLIP_NOTICE_ENABLED: "Recorte de marcos: activado",
  FRAME_CLIP_NOTICE_DISABLED: "Recorte de marcos: desactivado",
  ARROW_BINDING_INVERSE_MODE:
    "Modo Invertido: La vinculación de flechas predeterminada está ahora deshabilitada. Usa CTRL/CMD para habilitar temporalmente la vinculación cuando sea necesario.",
  ARROW_BINDING_NORMAL_MODE:
    "Modo Normal: La vinculación de flechas está ahora habilitada. Usa CTRL/CMD para deshabilitar temporalmente la vinculación cuando sea necesario.",
  WARNING_SERIOUS_ERROR:
    "ADVERTENCIA: ¡Excalidraw encontró un problema desconocido!\n\n" +
    "Existe el riesgo de que tus cambios más recientes no se puedan guardar.\n\n" +
    "Para estar seguro...\n" +
    "1) Por favor, selecciona tu bosquejo usando CTRL/CMD+A y haz una copia con CTRL/CMD+C.\n" +
    "2) Luego, crea un bosquejo vacío en un nuevo panel haciendo CTRL/CMD+clic en el botón de la barra de Excalidraw,\n" +
    "3) y pega tu trabajo en el nuevo documento con CTRL/CMD+V.",
  ARIA_LABEL_TRAY_MODE:
    "El modo bandeja ofrece un lienzo alternativo y más espacioso",
  TRAY_TRAY_MODE: "Activar/desactivar modo bandeja",
  TOGGLE_COMPACT_MODE: "Alternar modo compacto",
  TRAY_SCRIPT_LIBRARY: "Biblioteca de scripts",
  TRAY_SCRIPT_LIBRARY_ARIA: "Explorar la biblioteca de scripts de Excalidraw",
  TRAY_EXPORT: "Exportar imagen...",
  TRAY_EXPORT_ARIA: "Exportar imagen como archivo PNG, SVG o Excalidraw",
  TRAY_SAVE: "Guardar",
  TRAY_SWITCH_TO_MD: "Abrir como Markdown",
  TRAY_SWITCH_TO_MD_ARIA: "Cambiar a vista de Markdown",
  MASK_FILE_NOTICE:
    "Este es un archivo de máscara. Se usa para recortar y enmascarar partes de la imagen. Mantén presionado el aviso para abrir el video de ayuda.",
  INSTALL_SCRIPT_BUTTON: "Instalar o actualizar scripts de Excalidraw",
  OPEN_AS_MD: "Abrir como Markdown",
  EXPORT_IMAGE: `Exportar imagen`,
  OPEN_LINK:
    "Abrir texto seleccionado como enlace\n(SHIFT+CLICK para abrir en un nuevo panel)",
  LINK_BUTTON_CLICK_NO_TEXT:
    "Selecciona un elemento que contenga un enlace interno o externo.\n",
  LINEAR_ELEMENT_LINK_CLICK_ERROR:
    `Los enlaces de elementos de flecha y línea no se pueden navegar haciendo ${labelCTRL()} + CLICK en el elemento porque eso también activa el editor de línea.\n` +
    `Usa el menú contextual del click derecho para abrir el enlace, o haz clic en el indicador de enlace en la esquina superior derecha del elemento.\n`,
  FILENAME_INVALID_CHARS:
    'El nombre de archivo no puede contener ninguno de los siguientes caracteres: * " \\ < > : | ? #',
  FORCE_SAVE: "Guardar (también actualizará las transclusiones)",
  RAW: "Cambiar a modo VISTA PREVIA (solo afecta elementos de texto con enlaces o transclusiones)",
  PARSED:
    "Cambiar a modo BRUTO(RAW) (solo afecta elementos de texto con enlaces o transclusiones)",
  NOFILE: "Excalidraw (sin archivo)",
  COMPATIBILITY_MODE:
    "Archivo *.excalidraw abierto en modo de compatibilidad. Convierte al nuevo formato para la funcionalidad completa del complemento.",
  CONVERT_FILE: "Convertir a nuevo formato",
  DRAWING_LOAD_ERROR_TITLE: "No se puede cargar el dibujo: {filename}",
  DRAWING_LOAD_ERROR_MESSAGE: "Este archivo no se pudo cargar como un dibujo de Excalidraw.",
  DRAWING_LOAD_ERROR_NO_BACKUP: "No hay una copia de seguridad local disponible en este dispositivo.",
  DRAWING_LOAD_ERROR_CACHE_WAIT: "La caché de copias de seguridad locales sigue cargándose. Selecciona OK para comprobar de nuevo o Cancelar para continuar.",
  DRAWING_LOAD_ERROR_BACKUP_AVAILABLE: "Hay una copia de seguridad local disponible. ¿Quieres cargarla?",
  DRAWING_LOAD_ERROR_MORE_INFO: "Más información",
  DRAWING_LOAD_ERROR_DISMISS: "Descartar",
  DRAWING_LOAD_ERROR_REPORTED_ERROR: "Error indicado",
  DRAWING_LOAD_ERROR_DETAILS: "Una nota con la propiedad excalidraw-plugin en el frontmatter se trata como un dibujo de Excalidraw. Si falta su sección de datos de dibujo o está mal formada, no se puede cargar el dibujo. Una nota Markdown normal puede tener esta propiedad por error.\n\nUn conflicto de sincronización o una reconciliación interrumpida entre dispositivos es una posible causa de un JSON de dibujo mal formado. El error por sí solo no permite determinar la causa.\n\nUna copia de seguridad local puede contener una versión anterior legible del dibujo. Las copias se guardan por separado en cada dispositivo, por lo que el dispositivo donde editaste por última vez puede tener una copia más reciente. Cargar una copia de seguridad reemplaza el archivo de dibujo. Esta vista de información no modifica el archivo.",
  BACKUP_AVAILABLE:
    "Encontramos un error al cargar tu bosquejo. Esto pudo haber ocurrido si Obsidian se cerró inesperadamente durante una operación de guardado. Por ejemplo, si cerraste accidentalmente Obsidian en tu dispositivo móvil mientras guardabas.<br><br><b>BUENAS NOTICIAS:</b> Afortunadamente, hay una copia de seguridad local disponible. Sin embargo, ten en cuenta que si modificaste este bosquejo por última vez en un dispositivo diferente (ej. tablet) y ahora estás en tu computadora de escritorio, es probable que ese otro dispositivo tenga una copia de seguridad más reciente.<br><br>Recomiendo intentar abrir el bosquejo en tu otro dispositivo primero y restaurar la copia de seguridad desde su almacenamiento local.<br><br>¿Te gustaría cargar la copia de seguridad?",
  BACKUP_SAVE_AS_FILE:
    "Este bosquejo está vacío. Hay una copia de seguridad no vacía disponible. ¿Te gustaría restaurarla como un nuevo archivo y abrirla en una nueva pestaña?",
  BACKUP_SAVE: "Restaurar",
  BACKUP_DELETE: "Eliminar copia de seguridad",
  BACKUP_CANCEL: "Cancelar",
  CACHE_NOT_READY:
    "Disculpa las molestias, pero ocurrió un error al cargar tu archivo.<br><br><mark>Tener un poco de paciencia puede ahorrarte mucho tiempo...</mark><br><br>El complemento tiene una caché de respaldo, pero parece que acabas de iniciar Obsidian. La inicialización de la caché de respaldo puede tomar algún tiempo, generalmente hasta un minuto o más dependiendo del rendimiento de tu dispositivo. Recibirás una notificación en la esquina superior derecha cuando la inicialización de la caché esté completa.<br><br>Por favor, presiona OK para intentar cargar el archivo nuevamente y verificar si la caché ha terminado de inicializarse. Si ves un archivo completamente vacío detrás de este mensaje, te recomiendo esperar hasta que la caché de respaldo esté lista antes de continuar. Alternativamente, puedes elegir Cancelar para corregir tu archivo manualmente.<br>",
  OBSIDIAN_TOOLS_PANEL: "Panel de herramientas de Obsidian",
  ERROR_SAVING_IMAGE:
    "Ocurrió un error desconocido al obtener la imagen. Podría ser que por alguna razón la imagen no esté disponible o rechazó la solicitud de descarga de Obsidian.",
  WARNING_PASTING_ELEMENT_AS_TEXT:
    "NO SE PERMITE PEGAR ELEMENTOS DE EXCALIDRAW COMO ELEMENTO DE TEXTO",
  USE_INSERT_FILE_MODAL:
    "Usa 'Insertar CUALQUIER archivo' para incrustar una nota Markdown",
  RECURSIVE_INSERT_ERROR:
    "No puedes insertar recursivamente parte de una imagen en la misma imagen, ya que crearía un bucle infinito",
  CONVERT_TO_MARKDOWN: "Convertir a archivo...",
  SELECT_TEXTELEMENT_ONLY: "Seleccionar solo elemento de texto (no contenedor)",
  REMOVE_LINK: "Eliminar enlace del elemento de texto",
  WELCOME_RANK_NEXT: "¡más bosquejos hasta el siguiente rango!",
  WELCOME_RANK_LEGENDARY: "Estás en la cima. ¡Sigue siendo legendario!",
  WELCOME_COMMAND_PALETTE: 'Escribe "Excalidraw" en la Paleta de Comandos',
  WELCOME_OBSIDIAN_MENU:
    "Explora el Menú de Obsidian en la esquina superior derecha",
  WELCOME_SCRIPT_LIBRARY: "Visita la Librería de Scripts",
  WELCOME_HELP_MENU:
    "Encuentra ayuda en el menú de la esquina superior izquierda",
  WELCOME_YOUTUBE_ARIA: "Canal de YouTube de PKM Visual",
  WELCOME_YOUTUBE_LINK: "Echa un vistazo al canal de YouTube de PKM Visual.",
  WELCOME_SYM_ARIA: "Aprende Excalidraw, domina PKM y únete a la Comunidad",
  WELCOME_SYM_LINK: "Aprende Excalidraw, domina PKM y únete a la Comunidad",
  WELCOME_TWITTER_ARIA: "Sígueme en Twitter",
  WELCOME_TWITTER_LINK: "Sígueme en Twitter",
  WELCOME_DONATE_ARIA: "Dona para apoyar Excalidraw-Obsidian",
  WELCOME_DONATE_LINK: 'Di "Gracias" y apoya el complemento.',
  SAVE_IS_TAKING_LONG:
    "Guardar tu archivo anterior está tomando mucho tiempo. Por favor espera...",
  SAVE_IS_TAKING_VERY_LONG:
    "Para un mejor rendimiento, considera dividir bosquejos grandes en varios archivos más pequeños.",

  //ContentSearcher.ts
  SEARCH_COPIED_TO_CLIPBOARD: "Markdown listo en el portapapeles",
  SEARCH_COPY_TO_CLIPBOARD_ARIA:
    "Copia todo el diálogo de configuración al portapapeles como Markdown. Ideal para usar con herramientas como ChatGPT para buscar y entender la configuración.",
  SEARCH_SHOWHIDE_ARIA: "Mostrar/Ocultar barra de búsqueda",
  SEARCH_NEXT: "Siguiente",
  SEARCH_PREVIOUS: "Anterior",
  SETTINGS_TOOLBAR_COPY: "Copiar ajustes",
  SETTINGS_TOOLBAR_NOTEBOOKLM: "NotebookLM",
  SETTINGS_TOOLBAR_BUGS: "Errores",
  SETTINGS_TOOLBAR_WIKI: "Wiki",
  SETTINGS_TOOLBAR_YOUTUBE: "YouTube",
  SETTINGS_TOOLBAR_LEARN: "Aprender",
  SETTINGS_TOOLBAR_FOLLOW: "Twitter",
  SETTINGS_TOOLBAR_READ: "Leer libro",
  SETTINGS_TOOLBAR_KOFI: "Ko-fi",
  USE_DECLARATIVE_SETTINGS_NAME: "Usar ajustes con búsqueda",
  USE_DECLARATIVE_SETTINGS_DESC:
    "Usa la interfaz de ajustes de Obsidian con búsqueda y varias páginas. Desactívala para usar los ajustes heredados de Excalidraw en una sola página. Requiere reiniciar Obsidian.",

  //settings.ts
  NOTEBOOKLM_LINK_ARIA:
    "Pídele ayuda a NotebookLM sobre el complemento. Este modelo viene precargado con todas mis transcripciones de videos, notas de lanzamiento y otro contenido útil. Chatea con NotebookLM para explorar mis más de 250 videos y la documentación de Excalidraw.",
  LINKS_BUGS_ARIA:
    "Reporta errores y solicita nuevas funciones en la página de GitHub del complemento",
  LINKS_BUGS: "Reportar Errores",
  LINKS_YT_ARIA:
    "Visita mi canal de YouTube para aprender sobre Pensamiento Visual y Excalidraw",
  LINKS_YT: "Aprende en YouTube",
  LINKS_JOIN_SYM_ARIA:
    "Aprende Excalidraw, domina el Pensamiento Visual y únete a la Comunidad",
  LINKS_JOIN_SYM: "Aprender Excalidraw",
  LINKS_TWITTER: "Sígueme",
  LINKS_BOOK_ARIA: "Lee Sketch Your Mind, mi libro sobre Pensamiento Visual",
  LINKS_BOOK: "Lee el Libro",
  LINKS_WIKI: "Wiki del Complemento",
  LINKS_WIKI_ARIA: "Explora la Wiki del Complemento de Excalidraw",

  RELEASE_NOTES_NAME: "Mostrar Notas de la Versión después de actualizar",
  RELEASE_NOTES_DESC:
    "<b><u>Activado:</u></b> Muestra las notas de la versión cada vez que actualices Excalidraw a una versión más reciente.<br>" +
    `<b><u>Desactivado:</u></b> Modo silencioso. Aún puedes leer las notas de la versión en <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES}">GitHub</a>.`,
  WARN_ON_MANIFEST_MISMATCH_NAME:
    "Advertir sobre actualizaciones de complementos incompletos",
  WARN_ON_MANIFEST_MISMATCH_DESC:
    "Comprueba que el ejecutable de Excalidraw instalado coincida con la versión mostrada en la lista de complementos de Obsidian. Si no coinciden (a menudo después de una sincronización parcial), verás una advertencia y podrás actualizar. Desactívalo para dejar de comprobar.",
  NEWVERSION_NOTIFICATION_NAME: "Notificación de Actualización del Complemento",
  NEWVERSION_NOTIFICATION_DESC:
    "<b><u>Activado:</u></b> Muestra una notificación cuando hay una nueva versión del complemento disponible.<br>" +
    "<b><u>Desactivado:</u></b> Modo silencioso. Necesitarás verificar las actualizaciones del complemento en Complementos Comunitarios.",

  BASIC_HEAD: "Básico",
  BASIC_UPDATES_STARTUP_HEAD: "Actualizaciones e inicio",
  BASIC_UPDATES_STARTUP_DESC:
    "Notas de la versión, comprobaciones y avisos de actualizaciones, y la pantalla de inicio.",
  BASIC_FILES_FOLDERS_HEAD: "Archivos y carpetas",
  BASIC_FILES_FOLDERS_DESC:
    "Carpetas y rutas predeterminadas para dibujos, recortes, anotaciones, plantillas y scripts de Excalidraw Automate.",
  BASIC_STENCIL_LIBRARY_HEAD: "Biblioteca de elementos",
  BASIC_STENCIL_LIBRARY_DESC:
    "Elige dónde se guardan los datos de la biblioteca de elementos y configura su carpeta y archivo local.",
  BASIC_DESC: `En la configuración "Básico", puedes configurar opciones como mostrar las notas de la versión después de las actualizaciones, recibir notificaciones de actualización del complemento, establecer la ubicación predeterminada para nuevos bosquejos, especificar la carpeta de Excalidraw para incrustar bosquejos en documentos activos, definir un archivo de plantilla de Excalidraw, y designar una carpeta de scripts de Excalidraw Automate para gestionar scripts de automatización.`,
  FOLDER_NAME: "Carpeta de Excalidraw (¡Sensible a MAYÚSCULAS/minúsculas!)",
  FOLDER_DESC:
    "Ubicación predeterminada para nuevos bosquejos. Si está vacío, los bosquejos se crearán en la raíz de la Bóveda.",
  CROP_SUFFIX_NAME: "Sufijo para archivo recortado",
  CROP_SUFFIX_DESC:
    "La última parte del nombre del archivo para nuevos bosquejos creados al recortar una imagen. " +
    "Deja el campo vacío si no necesitas un sufijo.",
  CROP_PREFIX_NAME: "Prefijo para archivo recortado",
  CROP_PREFIX_DESC:
    "La primera parte del nombre del archivo para nuevos bosquejos creados al recortar una imagen. " +
    "Deja el campo vacío si no necesitas un prefijo.",
  ANNOTATE_SUFFIX_NAME: "Sufijo para archivo de anotación",
  ANNOTATE_SUFFIX_DESC:
    "La última parte del nombre del archivo para nuevos bosquejos creados al anotar una imagen. " +
    "Deja el campo vacío si no necesitas un sufijo.",
  ANNOTATE_PREFIX_NAME: "Prefijo para archivo de anotación",
  ANNOTATE_PREFIX_DESC:
    "La primera parte del nombre del archivo para nuevos bosquejos creados al anotar una imagen. " +
    "Deja el campo vacío si no necesitas un prefijo.",
  ANNOTATE_PRESERVE_SIZE_NAME: "Preservar tamaño de imagen al anotar",
  ANNOTATE_PRESERVE_SIZE_DESC:
    "Al anotar una imagen en Markdown, el enlace de la imagen de reemplazo incluirá el ancho de la imagen original.",
  CROP_FOLDER_NAME:
    "Carpeta de archivos recortados (¡Sensible a MAYÚSCULAS/minúsculas!)",
  CROP_FOLDER_DESC:
    "Ubicación predeterminada para nuevos bosquejos creados al recortar una imagen. Si el campo está vacío, los bosquejos se crearán siguiendo la configuración de adjuntos de la Bóveda.",
  ANNOTATE_FOLDER_NAME:
    "Carpeta de archivos de anotación de imagen (¡Sensible a MAYÚSCULAS/minúsculas!)",
  ANNOTATE_FOLDER_DESC:
    "Ubicación predeterminada para nuevos bosquejos creados al anotar una imagen. Si el campo está vacío, los bosquejos se crearán siguiendo la configuración de adjuntos de la Bóveda.",
  FOLDER_EMBED_NAME:
    "Usar carpeta de Excalidraw al incrustar un bosquejo en el documento activo",
  FOLDER_EMBED_DESC:
    "Define en qué carpeta se colocará el bosquejo recién insertado " +
    "al usar la acción de la paleta de comandos: 'Crear un nuevo bosquejo e incrustar en el documento activo'.<br>" +
    "<b><u>Activado:</u></b> Usar carpeta de Excalidraw<br><b><u>Desactivado:</u></b> Usar la carpeta de adjuntos definida en la configuración de Obsidian.",
  TEMPLATE_NAME:
    "Archivo o carpeta de plantillas de Excalidraw (¡Sensible a MAYÚSCULAS/minúsculas!)",
  TEMPLATE_DESC:
    "Ruta de archivo o carpeta completa a la plantilla de Excalidraw.<br>" +
    "<b>Archivo de Plantilla:</b>Ej.: Si tu plantilla está en la carpeta predeterminada de Excalidraw y su nombre es " +
    "Plantilla.md, la configuración sería: Excalidraw/Plantilla.md (o simplemente Excalidraw/Plantilla - puedes omitir la extensión de archivo .md). " +
    "Si estás usando Excalidraw en modo de compatibilidad, entonces tu plantilla también debe ser un archivo Excalidraw heredado " +
    "como Excalidraw/Plantilla.excalidraw. <br><b>Carpeta de Plantillas:</b> También puedes establecer una carpeta como tu plantilla. " +
    "En este caso, se te pedirá qué plantilla usar al crear un nuevo bosquejo.<br>" +
    "<b>Consejo:</b> Si estás usando el complemento Obsidian Templater, puedes añadir código Templater a tus diferentes plantillas de Excalidraw " +
    "para automatizar la configuración de tus bosquejos.",
  SCRIPT_FOLDER_NAME:
    "Carpeta de scripts para Excalidraw Automate (¡Sensible a MAYÚSCULAS/minúsculas!)",
  SCRIPT_FOLDER_DESC:
    "Los archivos que coloques en esta carpeta se tratarán como scripts de Excalidraw Automate. " +
    "Puedes acceder a tus scripts desde Excalidraw a través de la Paleta de Comandos de Obsidian. Asigna " +
    "atajos de teclado a tus scripts favoritos al igual que a cualquier otro comando de Obsidian. " +
    "La carpeta no puede ser la carpeta raíz de tu Bóveda. ",
  AI_HEAD: "Configuración de IA - Experimental",
  AI_DESC:
    `En la configuración de "IA", puedes configurar opciones para usar la API GPT de OpenAI. ` +
    `Aunque la API de OpenAI está en fase beta, su uso es estrictamente limitado; por lo tanto, requerimos que uses tu propia API KEY (clave de API). ` +
    `Puedes crear una cuenta de OpenAI, agregar un pequeño crédito (mínimo 5 USD) y generar tu propia API KEY (clave de API) ` +
    `Una vez que la API KEY (clave de API) esté configurada, podrás usar las herramientas de IA en Excalidraw. ` +
    `Estos ajustes se usan en ExcalidrawAutomate, Mermaid chat y diagram-to-code. En la mayoría de los casos solo necesitas configurar el proveedor, la clave API y los modelos predeterminados. Deja vacías las anulaciones de endpoints salvo que tu proveedor requiera URL personalizadas. Las configuraciones antiguas de IA específicas de OpenAI se migrarán aquí automáticamente en el primer inicio.`,
  AI_ENABLED_NAME: "Habilitar funcionalidades de IA",
  AI_ENABLED_DESC:
    "Necesitas reabrir Excalidraw para que los cambios surtan efecto.",
  AI_VERBOSE_LOGGING_NAME: "Habilitar registro detallado de IA",
  AI_VERBOSE_LOGGING_DESC:
    "Escribe diagnósticos detallados de solicitudes y respuestas de IA en la consola de desarrollador. Déjalo desactivado salvo que estés solucionando un problema.",
  AI_PROVIDER_NAME: "Definir proveedores disponibles",
  AI_PROVIDER_DESC:
    "Define los perfiles de proveedor disponibles para las listas de modelos de abajo. Texto, Visión e Imagen seleccionan su proveedor por separado.",
  AI_PROVIDER_PROFILE_ROW_DESC: "Tipo: {{providerType}}<br>API: {{apiKey}}",
  AI_PROVIDER_OPTION_OPENAI: "OpenAI",
  AI_PROVIDER_OPTION_ANTHROPIC: "Anthropic / Claude",
  AI_PROVIDER_OPTION_GOOGLE: "Google / Gemini",
  AI_PROVIDER_OPTION_XAI: "xAI / Grok",
  AI_PROVIDER_OPTION_OPENAI_COMPATIBLE: "Compatible con OpenAI / local",
  AI_PROVIDER_API_KEY_SET: "Configurada",
  AI_PROVIDER_API_KEY_NOT_SET: "Sin configurar",
  AI_PROVIDER_EDIT: "Editar proveedor",
  AI_PROVIDER_ADD: "Agregar proveedor",
  AI_PROVIDER_REMOVE: "Eliminar proveedor",
  AI_PROVIDER_RESTORE_DEFAULTS: "Restaurar proveedores predeterminados",
  AI_PROVIDER_DEFAULT_TEXT_MODEL_NAME: "Modelo de texto y multimodal",
  AI_PROVIDER_DEFAULT_TEXT_MODEL_DESC:
    "Modelo usado para chat de texto y solicitudes con imágenes, como Mermaid chat, diagram-to-code y análisis de wireframes.<br>Proveedor: {{provider}} ({{providerType}})<br>Clave API: {{apiKey}}<br>Nombre del modelo: {{model}}<br>Endpoint: {{endpoint}}<br>Compatibilidad multimodal: {{multimodalSupport}}",
  AI_PROVIDER_DEFAULT_IMAGE_MODEL_NAME: "Modelo de imagen",
  AI_PROVIDER_DEFAULT_IMAGE_MODEL_DESC:
    "Modelo usado para generación de imágenes, transformaciones guiadas por prompt y ediciones con máscara. Usa los botones Editar, Agregar y Eliminar para modificar la lista.<br>Proveedor: {{provider}} ({{providerType}})<br>Clave API: {{apiKey}}<br>Nombre del modelo: {{model}}<br>Resoluciones compatibles: {{sizes}}<br>Transformaciones por prompt: {{supportsPromptImageTransforms}}<br>Ediciones con máscara: {{supportsMaskImageEdits}}",
  AI_MODEL_CONFIG_DERIVED_ENDPOINT: "Derivado del proveedor seleccionado",
  AI_MODEL_EDIT: "Editar modelo",
  AI_MODEL_ADD: "Agregar modelo",
  AI_MODEL_REMOVE: "Eliminar modelo",
  AI_MODEL_RESTORE_DEFAULTS: "Restaurar modelos predeterminados",
  AI_IMAGE_MODEL_CAPABILITIES_SIZES_NAME: "Resoluciones compatibles",
  AI_IMAGE_MODEL_CAPABILITIES_SIZES_PLACEHOLDER:
    "1024x1024, 1536x1024, 1024x1536",
  AI_IMAGE_MODEL_CAPABILITIES_TRANSFORMS_NAME:
    "Transformaciones de imagen por prompt",
  AI_IMAGE_MODEL_CAPABILITIES_TRANSFORMS_DESC:
    "Actívalo cuando el modelo acepte una imagen de entrada más un prompt de texto para ediciones sin máscara.",
  AI_IMAGE_MODEL_CAPABILITIES_MASK_EDITS_NAME:
    "Ediciones de imagen con máscara",
  AI_IMAGE_MODEL_CAPABILITIES_MASK_EDITS_DESC:
    "Actívalo cuando el modelo admita reemplazar regiones concretas de una imagen de entrada mediante una máscara.",
  AI_IMAGE_MODEL_CAPABILITIES_EDITS_YES: "Sí",
  AI_IMAGE_MODEL_CAPABILITIES_EDITS_NO: "No",
  AI_IMAGE_MODEL_CAPABILITY_MODAL_ADD_TITLE:
    "Agregar entrada de modelo de imagen",
  AI_IMAGE_MODEL_CAPABILITY_MODAL_EDIT_TITLE:
    "Editar entrada de modelo de imagen",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_NAME: "ID del modelo",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_DESC:
    "Usa el nombre exacto del modelo expuesto por tu proveedor.",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_PLACEHOLDER: "p. ej.: gpt-image-2",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZES_DESC:
    "Agrega una resolución compatible por fila.",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZE_LABEL: "Resolución",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_ADD_SIZE: "Agregar resolución",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_REMOVE_SIZE: "Eliminar",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_REQUIRED:
    "El ID del modelo es obligatorio.",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZE_REQUIRED:
    "Agrega al menos una resolución compatible.",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_DUPLICATE_MODEL:
    "Ya existe una entrada con este ID de modelo.",
  AI_PROVIDER_PROFILE_MODAL_ADD_TITLE: "Añadir perfil de proveedor",
  AI_PROVIDER_PROFILE_MODAL_EDIT_TITLE: "Editar perfil de proveedor",
  AI_PROVIDER_PROFILE_MODAL_NAME_NAME: "Nombre del perfil",
  AI_PROVIDER_PROFILE_MODAL_NAME_DESC:
    "Esta etiqueta aparece en los menús desplegables de modelos.",
  AI_PROVIDER_PROFILE_MODAL_NAME_PLACEHOLDER: "ej.: OpenAI",
  AI_PROVIDER_PROFILE_MODAL_TYPE_NAME: "Tipo de proveedor",
  AI_PROVIDER_PROFILE_MODAL_TYPE_DESC:
    "Seleccione la familia de API utilizada por este perfil.",
  // AI credentials and text-model reasoning
  AI_REASONING_NAME: "Esfuerzo de razonamiento",
  AI_REASONING_DESC: "Usa el valor predeterminado de la API o un nivel compatible con este modelo OpenAI. Los modelos desconocidos solo admiten Predeterminado.",
  AI_REASONING_DEFAULT: "Predeterminado (API)",
  AI_REASONING_INVALID: "Este nivel no es compatible con el modelo seleccionado. Elige Predeterminado o un nivel compatible.",
  API_KEY_SOURCE_NAME: "Almacenamiento de la clave API",
  API_KEY_SOURCE_DESC: "Las claves se guardan ofuscadas, no en texto plano. La ofuscación es reversible y no es cifrado. Elegir SecretStorage elimina la clave guardada de los ajustes de Excalidraw.",
  API_KEY_SOURCE_SETTINGS: "Ajustes ofuscados (sincronizados con la bóveda)",
  API_KEY_SOURCE_SECRET: "Obsidian SecretStorage (este dispositivo)",
  API_KEY_SECRET_NAME: "Secreto",
  API_KEY_SECRET_DESC: "Elige un secreto gestionado en los ajustes de Obsidian. Solo su nombre se guarda en la bóveda; configura el secreto en cada dispositivo. Requiere Obsidian 1.11.4 o posterior.",
  API_KEY_SECRET_SELECT: "Selecciona un secreto",
  API_KEY_MISSING: "No hay ninguna clave API disponible. Introduce una en los ajustes de Excalidraw o selecciona un secreto configurado en este dispositivo.",
  AI_REASONING_NONE: "Ninguno",
  AI_REASONING_MINIMAL: "Mínimo",
  AI_REASONING_LOW: "Bajo",
  AI_REASONING_MEDIUM: "Medio",
  AI_REASONING_HIGH: "Alto",
  AI_REASONING_XHIGH: "Muy alto",
  AI_REASONING_MAX: "Máximo",

  AI_PROVIDER_PROFILE_MODAL_API_KEY_NAME: "Clave API",
  AI_PROVIDER_PROFILE_MODAL_API_KEY_DESC:
    "Las claves se guardan ofuscadas, no en texto plano. La ofuscación es reversible y no es cifrado. Elegir SecretStorage elimina la clave guardada de los ajustes de Excalidraw.",
  AI_PROVIDER_PROFILE_MODAL_API_KEY_PLACEHOLDER: "Clave API del proveedor",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_NAME: "URL base",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_DESC:
    "URL base utilizada para derivar los endpoints del proveedor.",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_PLACEHOLDER:
    "ej.: https://api.openai.com/v1",
  AI_PROVIDER_PROFILE_MODAL_OPENAI_COMPATIBLE_HINT:
    "Para LLM locales compatibles con OpenAI, ingrese una clave ficticia si no se requiere una real para que Excalidraw reconozca el perfil como configurado.",
  AI_PROVIDER_PROFILE_MODAL_NAME_REQUIRED:
    "El nombre del perfil de proveedor es obligatorio.",
  AI_PROVIDER_PROFILE_MODAL_DUPLICATE_NAME:
    "Ya existe un perfil de proveedor con este nombre.",
  AI_MODEL_CONFIG_MODAL_NAME_NAME: "Nombre de la entrada",
  AI_MODEL_CONFIG_MODAL_NAME_DESC:
    "Esta etiqueta aparece en el menú desplegable.",
  AI_MODEL_CONFIG_MODAL_NAME_PLACEHOLDER: "ej.: gpt-6-luna",
  AI_MODEL_CONFIG_MODAL_PROVIDER_NAME: "Proveedor",
  AI_MODEL_CONFIG_MODAL_PROVIDER_DESC:
    "Elija qué perfil de proveedor debe usar este modelo.",
  AI_MODEL_CONFIG_MODAL_MODEL_NAME: "Nombre del modelo",
  AI_MODEL_CONFIG_MODAL_MODEL_DESC:
    "Nombre exacto del modelo enviado a la API.",
  AI_MODEL_CONFIG_MODAL_MODEL_PLACEHOLDER: "ej.: gpt-6-luna",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_NAME: "Sobrescribir endpoint",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_DESC:
    "Sobrescritura opcional del endpoint completo para este modelo. Dejar en blanco para derivarlo del perfil del proveedor.",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_PLACEHOLDER: "Endpoint completo opcional",
  AI_MODEL_CONFIG_MODAL_MULTIMODAL_NAME: "Compatibilidad multimodal",
  AI_MODEL_CONFIG_MODAL_MULTIMODAL_DESC:
    "Permite que este modelo de texto acepte imágenes para análisis y tareas tipo diagram-to-code.",
  AI_MODEL_CONFIG_MODAL_NAME_REQUIRED:
    "El nombre de la entrada es obligatorio.",
  AI_MODEL_CONFIG_MODAL_PROVIDER_REQUIRED: "Seleccione un perfil de proveedor.",
  AI_MODEL_CONFIG_MODAL_MODEL_REQUIRED: "El nombre del modelo es obligatorio.",
  AI_MODEL_CONFIG_MODAL_DUPLICATE_NAME:
    "Ya existe una entrada de modelo con este nombre.",
  AI_TEXT_MODEL_MODAL_ADD_TITLE: "Añadir modelo de texto",
  AI_TEXT_MODEL_MODAL_EDIT_TITLE: "Editar modelo de texto",
  AI_VISION_MODEL_MODAL_ADD_TITLE: "Añadir modelo de visión",
  AI_VISION_MODEL_MODAL_EDIT_TITLE: "Editar modelo de visión",
  AI_IMAGE_MODEL_MODAL_ADD_TITLE: "Añadir modelo de imagen",
  AI_IMAGE_MODEL_MODAL_EDIT_TITLE: "Editar modelo de imagen",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_NAME:
    "Presupuesto predeterminado de tokens salientes de IA",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_DESC:
    "Valor predeterminado para AIRequest.maxOutgoingTokens. Excalidraw lo usa como presupuesto aproximado para el texto saliente y recorta primero los prompts largos o el historial de chat antiguo. También puede afectar al texto enviado con solicitudes de imagen.",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_PLACEHOLDER: "p. ej.: 8000",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_NAME:
    "Límite predeterminado de tokens de respuesta de IA",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_DESC:
    "Valor predeterminado para AIRequest.maxTokens. Limita las respuestas de texto o multimodales devueltas por el modelo. No afecta a los endpoints directos de generación o edición de imágenes.",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_PLACEHOLDER: "p. ej.: 4096",
  // AI Usage Metering - AIUsageModal
  AI_USAGE_MODAL_TITLE: "Uso de IA (esta sesión)",
  AI_USAGE_MODAL_TEXT_MODELS_HEADING: "Modelos de texto / multimodal",
  AI_USAGE_MODAL_IMAGE_MODELS_HEADING: "Modelos de generación de imágenes",
  AI_USAGE_MODAL_TABLE_COL_MODEL: "Modelo",
  AI_USAGE_MODAL_TABLE_COL_INPUT: "Tokens de entrada",
  AI_USAGE_MODAL_TABLE_COL_OUTPUT: "Tokens de salida",
  AI_USAGE_MODAL_TABLE_COL_IMAGE_MODEL: "Modelo",
  AI_USAGE_MODAL_TABLE_COL_GENERATIONS: "Imágenes generadas",
  AI_USAGE_MODAL_TABLE_TOTAL: "Total",
  AI_USAGE_MODAL_NO_USAGE:
    "No se han realizado solicitudes de IA en esta sesión.",
  AI_USAGE_MODAL_SESSION_NOTE:
    "El uso se acumula solo para la sesión actual de Obsidian y no se conserva entre reinicios.",
  AI_USAGE_MODAL_COPY_MARKDOWN: "Copiar como Markdown",
  AI_USAGE_MODAL_COPY_SUCCESS: "Tabla de uso copiada al portapapeles.",
  AI_USAGE_MODAL_COPY_FAILURE: "Error al copiar al portapapeles.",
  AI_USAGE_MODAL_TABLE_MARKDOWN_TITLE: "## Uso de IA (esta sesión)",
  // AI Usage button - Settings
  AI_USAGE_SETTINGS_BUTTON_NAME: "Uso de tokens en la sesión",
  AI_USAGE_SETTINGS_BUTTON_DESC:
    "Ver el consumo de tokens de IA en la sesión actual de Obsidian desglosado por modelo. El uso se reinicia al reiniciar.",
  SAVING_HEAD: "Guardar",
  SAVING_STORAGE_AUTOSAVE_HEAD: "Almacenamiento y guardado automático",
  SAVING_STORAGE_AUTOSAVE_DESC:
    "Controla la compresión del JSON de los dibujos y los intervalos de guardado automático en escritorio y móvil.",
  SAVING_DESC:
    "En la sección 'Guardar' de la Configuración de Excalidraw, puedes configurar cómo se guardan tus bosquejos. Esto incluye opciones para comprimir el JSON de Excalidraw en Markdown, establecer intervalos de autoguardado para escritorio y móvil, definir formatos de nombre de archivo y elegir si usar la extensión de archivo .excalidraw.md o .md. ",
  COMPRESS_NAME: "Comprimir JSON de Excalidraw en Markdown",
  COMPRESS_DESC:
    "Al habilitar esta función, Excalidraw almacenará el JSON del bosquejo en un formato comprimido Base64 " +
    `utilizando el algoritmo <a href="${URLs.PIEROXY_NET_BLOG_PAGES_LZ_STRING_INDEX_HTML}">LZ-String</a>. ` +
    "Esto reducirá la probabilidad de que el JSON de Excalidraw sature tus resultados de búsqueda en Obsidian. " +
    "Como efecto secundario, también reducirá el tamaño de los archivos de los bosquejos de Excalidraw. " +
    "Cuando cambias un bosquejo de Excalidraw a la vista de Markdown, usando el menú de opciones en Excalidraw, el archivo " +
    "se guardará sin compresión, para que puedas leer y editar la cadena JSON. El bosquejo se comprimirá de nuevo " +
    "una vez que vuelvas a la vista de Excalidraw. " +
    "La configuración solo tiene efecto 'en adelante', es decir, los bosquejos existentes no se verán afectados por la configuración " +
    "hasta que los abras y los guardes.<br><b><u>Activado:</u></b> Comprime el JSON del bosquejo<br><b><u>Desactivado:</u></b> Deja el JSON del bosquejo sin comprimir ",
  DECOMPRESS_FOR_MD_NAME:
    "Descomprimir JSON de Excalidraw en la vista de Markdown",
  DECOMPRESS_FOR_MD_DESC:
    "Al habilitar esta función, Excalidraw descomprimirá automáticamente el JSON del bosquejo cuando cambies a la vista de Markdown. " +
    "Esto te permitirá leer y editar fácilmente la cadena JSON. El bosquejo se comprimirá de nuevo " +
    "una vez que vuelvas a la vista de Excalidraw y guardes el bosquejo (CTRL+S).<br>" +
    "Recomiendo desactivar esta función, ya que resultará en tamaños de archivo más pequeños y evitará resultados innecesarios en la búsqueda de Obsidian. " +
    "Siempre puedes usar el comando 'Excalidraw: Descomprimir archivo Excalidraw actual' desde la paleta de comandos " +
    "para descomprimir manualmente el JSON del bosquejo cuando necesites leerlo o editarlo.",
  AUTOSAVE_INTERVAL_DESKTOP_NAME: "Intervalo para autoguardado en Escritorio",
  AUTOSAVE_INTERVAL_DESKTOP_DESC:
    "Es el intervalo de tiempo entre guardados. El autoguardado se omitirá si no hay cambios en el bosquejo. " +
    "Excalidraw también guardará el archivo al cerrar una pestaña del espacio de trabajo o al navegar dentro de Obsidian, pero lejos de la pestaña activa de Excalidraw (es decir, hacer clic en la barra de Obsidian o revisar los enlaces inversos, etc.). " +
    "Excalidraw no podrá guardar tu trabajo al cerrar Obsidian directamente, ya sea terminando el proceso de Obsidian o haciendo clic para cerrar Obsidian por completo.",
  AUTOSAVE_INTERVAL_MOBILE_NAME: "Intervalo para autoguardado en Móvil",
  AUTOSAVE_INTERVAL_MOBILE_DESC:
    "Recomiendo un intervalo más frecuente para móviles. " +
    "Excalidraw también guardará el archivo al cerrar una pestaña del espacio de trabajo o al navegar dentro de Obsidian, pero lejos de la pestaña activa de Excalidraw (es decir, tocar la barra de Obsidian o revisar los enlaces inversos, etc.). " +
    "Excalidraw no podrá guardar tu trabajo al cerrar Obsidian directamente (es decir, al deslizar la aplicación para cerrarla). También ten en cuenta que cuando cambias de aplicación en un dispositivo móvil, a veces Android e iOS cierran " +
    "Obsidian en segundo plano para ahorrar recursos del sistema. En tal caso, Excalidraw no podrá guardar los últimos cambios.",
  FILENAME_HEAD: "Nombre de archivo",
  FILENAME_GROUP_DESC:
    "Configura cómo se generan los nombres de dibujos nuevos, incrustados, recortados y anotados.",
  FILENAME_DESC:
    `<p>Haz click en este enlace para la <a href="${URLs.MOMENTJS_COM_DOCS}">` +
    `referencia de formato de fecha y hora</a>.</p>`,
  FILENAME_SAMPLE: "El nombre de archivo para un nuevo bosquejo es: ",
  FILENAME_EMBED_SAMPLE:
    "El nombre de archivo para un nuevo bosquejo incrustado es: ",
  FILENAME_PREFIX_NAME: "Prefijo del nombre de archivo",
  FILENAME_PREFIX_DESC: "La primera parte del nombre del archivo. ",
  FILENAME_PREFIX_EMBED_NAME:
    "Prefijo del nombre de archivo al incrustar un nuevo bosquejo en una nota Markdown",
  FILENAME_PREFIX_EMBED_DESC:
    "Debería el nombre del nuevo bosquejo insertado comenzar con el nombre de la nota Markdown activa " +
    "al usar la acción de la paleta de comandos: <code>Crear un nuevo bosquejo e incrustar en el documento activo</code>?<br>" +
    "<b><u>Activado:</u></b> Sí, el nombre del nuevo bosquejo debería comenzar con el nombre del archivo del documento activo.<br><b><u>Desactivado:</u></b> No, el nombre del nuevo bosquejo no debería incluir el nombre del archivo del documento activo.",
  FILENAME_POSTFIX_NAME:
    "Texto personalizado después del nombre de la nota Markdown al incrustar",
  FILENAME_POSTFIX_DESC:
    "Afecta el nombre del archivo solo al incrustarlo en un documento Markdown. Este texto se insertará después del nombre de la nota, pero antes de la fecha.",
  FILENAME_DATE_NAME: "Fecha en el nombre de archivo",
  FILENAME_DATE_DESC:
    "La última parte del nombre del archivo. Deja en blanco si no quieres incluir una fecha.",
  FILENAME_EXCALIDRAW_EXTENSION_NAME: ".excalidraw.md o .md",
  FILENAME_EXCALIDRAW_EXTENSION_DESC:
    "Esta configuración no aplica si usas Excalidraw en modo de compatibilidad, " +
    "es decir, si no usas archivos Markdown de Excalidraw. <br><b><u>Activado:</u></b> el nombre de archivo termina en .excalidraw.md<br><b><u>Desactivado:</u></b> el nombre de archivo termina en .md",
  DISPLAY_HEAD: "Apariencia y Comportamiento de Excalidraw",
  DISPLAY_DESC:
    "En la sección 'Apariencia y Comportamiento' de la Configuración de Excalidraw, puedes ajustar cómo se ve y se comporta Excalidraw. Esto incluye opciones para estilos dinámicos, modo para zurdos, coincidencia de temas de Excalidraw y Obsidian, modos predeterminados y más.",
  DISPLAY_EDITOR_PREVIEWS_HEAD: "Edición y vistas previas",
  DISPLAY_EDITOR_PREVIEWS_DESC:
    "Configura los gestos de edición del lienzo y cómo aparecen los archivos de Excalidraw en el modo de lectura y las vistas previas al pasar el cursor.",
  OVERRIDE_OBSIDIAN_FONT_SIZE_NAME:
    "Limitar tamaño de fuente de Obsidian al texto del editor",
  OVERRIDE_OBSIDIAN_FONT_SIZE_DESC:
    "La configuración de tamaño de fuente personalizada de Obsidian afecta toda la interfaz, incluyendo Excalidraw y los temas que dependen del tamaño de fuente predeterminado. " +
    "Habilitar esta opción restringe los cambios de tamaño de fuente al texto del editor, lo que mejorará el aspecto de Excalidraw. " +
    "Si partes de la interfaz de usuario se ven incorrectas después de habilitarla, intenta desactivar esta configuración.",
  DYNAMICSTYLE_NAME: "Estilo dinámico",
  DYNAMICSTYLE_DESC:
    "Cambia los colores de la interfaz de usuario de Excalidraw para que coincidan con el color del lienzo",
  LEFTHANDED_MODE_NAME: "Modo para zurdos",
  LEFTHANDED_MODE_DESC:
    "Actualmente solo tiene efecto en el modo de bandeja. Si está activado, la bandeja estará en el lado derecho." +
    "<br><b><u>Activado:</u></b> Modo para zurdos. <br><b><u>Desactivado:</u></b> Modo para diestros.",
  IFRAME_MATCH_THEME_NAME:
    "Incrustaciones de Markdown para que coincidan con el tema de Excalidraw",
  IFRAME_MATCH_THEME_DESC:
    "<b><u>Activado:</u></b> Establece esto en verdadero si, por ejemplo, estás usando Obsidian en modo oscuro pero usas Excalidraw con un fondo claro. " +
    "Con esta configuración, el documento Markdown incrustado de Obsidian coincidirá con el tema de Excalidraw (es decir, colores claros si Excalidraw está en modo claro).<br>" +
    "<b><u>Desactivado:</u></b> Establece esto en falso si quieres que el documento Markdown incrustado de Obsidian coincida con el tema de Obsidian (es decir, colores oscuros si Obsidian está en modo oscuro).",
  MATCH_THEME_NAME: "Nuevo bosquejo para que coincida con el tema de Obsidian",
  MATCH_THEME_DESC:
    "Si el tema es oscuro, el nuevo bosquejo se creará en modo oscuro. Esto no aplica cuando usas una plantilla para nuevos bosquejos. " +
    "Tampoco afectará cuando abras un bosquejo existente. Esos seguirán el tema de la plantilla/bosquejo respectivamente." +
    "<br><b><u>Activado:</u></b> Sigue el Tema de Obsidian <br><b><u>Desactivado:</u></b> Sigue el el tema definido en tu plantilla",
  MATCH_THEME_ALWAYS_NAME:
    "Bosquejos existentes para que coincidan con el tema de Obsidian",
  MATCH_THEME_ALWAYS_DESC:
    "Si el tema es oscuro, los bosquejos se abrirán en modo oscuro. Si tu tema es claro, se abrirán en modo claro. " +
    "<br><b><u>Activado:</u></b> Coincide con el tema de Obsidian<br><b><u>Desactivado:</u></b> Se abre con el mismo tema que la última vez que se guardó",
  MATCH_THEME_TRIGGER_NAME:
    "Excalidraw para seguir cuando cambie el tema de Obsidian",
  MATCH_THEME_TRIGGER_DESC:
    "Si esta opción está habilitada, el panel de Excalidraw abierto cambiará a modo claro/oscuro cuando cambie el tema de Obsidian. " +
    "<br><b><u>Activado:</u></b> Sigue el cambio de tema <br><b><u>Desactivado:</u></b> Los bosquejos no se ven afectados por los cambios de tema de Obsidian",
  DEFAULT_OPEN_MODE_NAME: "Modo predeterminado al abrir Excalidraw",
  DEFAULT_OPEN_MODE_DESC:
    "Especifica el modo en que se abre Excalidraw: Normal, Zen o Vista. También puedes configurar este comportamiento a nivel de archivo " +
    "añadiendo la clave excalidraw-default-mode al frontmatter de tu documento con un valor de: normal, view o zen.",
  DEFAULT_PEN_MODE_NAME: "Modo lápiz",
  DEFAULT_PEN_MODE_DESC:
    "¿Debe habilitarse automáticamente el modo lápiz al abrir Excalidraw?",
  ENABLE_DOUBLE_CLICK_TEXT_EDITING_NAME:
    "Habilitar creación de texto con doble click",
  DISABLE_DOUBLE_TAP_ERASER_NAME:
    "Habilitar borrador con doble tap(toque) en modo lápiz",
  DISABLE_SINGLE_FINGER_PANNING_NAME:
    "Habilitar desplazamiento con un solo dedo en modo lápiz",
  SHOW_PEN_MODE_FREEDRAW_CROSSHAIR_NAME: "Mostrar mira (+) en modo lápiz",
  SHOW_PEN_MODE_FREEDRAW_CROSSHAIR_DESC:
    "Muestra una mira en modo lápiz al usar la herramienta de dibujo a mano alzada. <b><u>Activado:</u></b> MOSTRAR <b><u>Desactivado:</u></b> OCULTAR<br>" +
    "El efecto depende del dispositivo. La mira es típicamente visible en tabletas de dibujo, MS Surface, pero no en iOS.",
  SHOW_DRAWING_OR_MD_IN_HOVER_PREVIEW_NAME:
    "Renderizar archivo de Excalidraw como imagen en la vista previa al pasar el mouse...",
  SHOW_DRAWING_OR_MD_IN_HOVER_PREVIEW_DESC:
    "...incluso si el archivo tiene la clave frontmatter <b>excalidraw-open-md: true</b>.<br>" +
    "Cuando esta configuración está desactivada y el archivo está configurado para abrirse en Markdown por defecto, " +
    "la vista previa al pasar el mouse mostrará el lado Markdown del documento.<br>" +
    "Nota: <b>excalidraw-open-md</b> es diferente de <b>excalidraw-embed-md</b>. Si <b>excalidraw-embed-md</b> está establecido en true, a vista previa al pasar el mouse siempre mostrará el lado Markdown, sin importar esta configuración. Para forzar la renderización de la imagen al incrustar, usa <code>![[drawing#^as-image]]</code> en tu archivo Markdown.",
  SHOW_DRAWING_OR_MD_IN_READING_MODE_NAME:
    "Renderizar como imagen en el modo de lectura Markdown de un archivo de Excalidraw",
  SHOW_DRAWING_OR_MD_IN_READING_MODE_DESC:
    `Cuando estás en modo de lectura Markdown (es decir, leyendo el reverso del bosquejo), ¿debe renderizarse el bosquejo de Excalidraw como una imagen? ` +
    `Esta configuración no afectará la visualización del bosquejo cuando estés en modo Excalidraw, cuando incrustes el bosquejo en un documento Markdown o cuando se renderice la vista previa al pasar el mouse.<br><ul>` +
    `<li>Consulta otra configuración relacionada para la <a href='#${
      TAG_PDFEXPORT
    }'>Exportación a PDF</a> en 'Incrustación y Exportación' más abajo.</li></ul><br>` +
    `Debes cerrar el archivo activo de Excalidraw/Markdown y volver a abrirlo para que este cambio surta efecto.`,
  SHOW_DRAWING_OR_MD_IN_EXPORTPDF_NAME:
    "Renderizar Excalidraw como Imagen en la Exportación a PDF de Obsidian",
  SHOW_DRAWING_OR_MD_IN_EXPORTPDF_DESC:
    `Esta configuración controla cómo se exportan los archivos de Excalidraw a PDF usando la función incorporada de Obsidian <b>Exportar a PDF</b>.<br>` +
    `<ul><li><b>Habilitado:</b> El PDF incluirá el bosquejo de Excalidraw como una imagen.</li>` +
    `<li><b>Desactivado:</b> El PDF incluirá el contenido Markdown como texto.</li></ul>` +
    `Nota: Esta configuración no afecta la función de exportación a PDF dentro del propio Excalidraw.<br>` +
    `Consulta la otra configuración relacionada para el <a href='#${
      TAG_MDREADINGMODE
    }'>Modo de Lectura de Markdown</a> en 'Apariencia y Comportamiento' más arriba.<br>` +
    `⚠️ Debes cerrar y volver a abrir el archivo de Excalidraw/Markdown para que los cambios surtan efecto. ⚠️`,
  MODES_HEAD: "Modos",
  SIDEPANEL_POPOUT_NAME: "Abrir el panel lateral de Excalidraw en una ventana independiente",
  SIDEPANEL_POPOUT_DESC: "En escritorio, al activar este ajuste, el panel lateral de Excalidraw se abre en una ventana independiente la próxima vez que lo muestres. Al desactivarlo, el panel vuelve a la barra lateral sin desplegarla. Los movimientos manuales posteriores se conservan.",
  MODES_DESC:
    "Elige diseños de interfaz específicos para cada dispositivo, controles de la barra de título y la posición de la bandeja para diestros o zurdos.",
  HOTKEY_OVERRIDE_HEAD: "Anulaciones de atajos de teclado",
  HOTKEY_OVERRIDE_GROUP_DESC:
    "Administra las combinaciones de Excalidraw que deben tener prioridad sobre los atajos de Obsidian en conflicto.",
  HOTKEY_OVERRIDE_CONTROL_NAME: "Administrar anulaciones de atajos",
  HOTKEY_OVERRIDE_DESC:
    `Algunos de los atajos de teclado de Excalidraw, como <code>${labelCTRL()}+Enter</code> para editar texto o <code>${labelCTRL()}+K</code> para crear un enlace de elemento ` +
    "entran en conflicto con la configuración de atajos de teclado de Obsidian. Las combinaciones de atajos de teclado que agregues a continuación anularán la configuración de atajos de teclado de Obsidian mientras usas Excalidraw. Por lo tanto, " +
    `puedes agregar <code>${labelCTRL()}+G</code> si quieres que el comportamiento predeterminado sea Agrupar Objeto en Excalidraw en lugar de abrir la Vista de Gráfico.`,
  THEME_HEAD: "Tema y estilo",
  THEME_DESC:
    "Controla el estilo de la interfaz, los temas de dibujos e incrustaciones, el modo de apertura y el espacio seguro en móviles.",
  ZOOM_AND_PAN_HEAD: "Zoom y panorámica",
  ZOOM_AND_PAN_DESC:
    "Configura el comportamiento del ratón, el tacto, la apertura, el cambio de tamaño y el intervalo de zoom.",
  DEFAULT_PINCHZOOM_NAME: "Permitir zoom con pellizco en modo lápiz",
  DEFAULT_PINCHZOOM_DESC:
    "El zoom con pellizco en modo lápiz, al usar la herramienta de dibujo a mano alzada, está deshabilitado por defecto para evitar zooms accidentales no deseados con la palma de la mano.<br>" +
    "<b><u>Activado:</u></b> Habilita el zoom con pellizco en modo lápiz <br><b><u>Desactivado:</u></b>Deshabilita el zoom con pellizco en modo lápiz",

  DEFAULT_WHEELZOOM_NAME: "Invertir la preferencia de zoom con la rueda",
  DEFAULT_WHEELZOOM_DESC:
    "Se aplica a todos los dibujos e invierte la preferencia de <b>Dispositivo de entrada</b> del dibujo (si la rueda del ratón hace zoom o desplaza). La preferencia del dibujo solo se aplica al dibujo actual y se puede guardar en una plantilla.",

  ZOOM_TO_FIT_NAME: "Zoom para ajustar al redimensionar la vista",
  ZOOM_TO_FIT_DESC:
    "Zoom para ajustar el bosquejo cuando se redimensiona el panel." +
    "<br><b><u>Activado:</u></b> Zoom para ajustar<br><b><u>Desactivado:</u></b> Auto-zoom deshabilitado",
  ZOOM_TO_FIT_ONOPEN_NAME: "Zoom para ajustar al abrir archivo",
  ZOOM_TO_FIT_ONOPEN_DESC:
    "Zoom para ajustar el bosquejo cuando se abre por primera vez." +
    "<br><b><u>Activado:</u></b> Zoom para ajustar<br><b><u>Desactivado:</u></b> Auto-zoom deshabilitado",
  ZOOM_TO_FIT_MAX_LEVEL_NAME: "Nivel máximo de zoom para ajustar",
  ZOOM_TO_FIT_MAX_LEVEL_DESC:
    "Establece el nivel máximo al que el zoom para encajar agrandará el bosquejo. El mínimo es 0.5 (50%) y el máximo es 10 (1000%).",
  ZOOM_STEP_NAME: "Incremento del zoom",
  ZOOM_STEP_DESC:
    "Incremento del zoom (en puntos porcentuales) para acciones como el zoom con la rueda del ratón. Valores más pequeños dan un control más preciso, pero pueden requerir un desplazamiento excesivo. Predeterminado: 5%.",
  ZOOM_MIN_NAME: "Zoom mínimo",
  ZOOM_MIN_DESC:
    "Qué tanto puedes alejarte con el zoom (para que quepa más del bosquejo en la pantalla). Predeterminado: 10%. Históricamente, los valores por debajo del 10% eran inestables; bájalo con precaución y restablece a 10% si surgen problemas.",
  ZOOM_MAX_NAME: "Zoom máximo",
  ZOOM_MAX_DESC:
    "Límite superior del zoom. Predeterminado: 3000%. Por lo general, no es necesario cambiarlo; se incluye para ser exhaustivos.",
  PEN_HEAD: "Lápiz",
  PEN_DESC:
    "Configura el modo lápiz automático, los gestos táctiles, el borrador y la cruz de dibujo libre.",
  GRID_HEAD: "Cuadrícula",
  GRID_DESC:
    "Configura la dirección de la cuadrícula, el color automático o personalizado y la opacidad.",
  GRID_DYNAMIC_COLOR_NAME: "Color de cuadrícula dinámica",
  GRID_DYNAMIC_COLOR_DESC:
    "<b><u>Activado:</u></b> Cambia el color de la cuadrícula para que coincida con el color del lienzo<br><b><u>Desactivado:</u></bUsar el color de abajo como color de la cuadrícula",
  GRID_COLOR_NAME: "Color de la cuadrícula",
  GRID_OPACITY_NAME: "Opacidad de la cuadrícula",
  GRID_OPACITY_DESC:
    "La opacidad de la cuadrícula también controlará la opacidad del recuadro de vinculación al vincular una flecha a un elemento.<br>" +
    "Establece la opacidad de la cuadrícula. 0 es transparente, 100 es opaco.",
  GRID_DIRECTION_NAME: "Dirección de la cuadrícula",
  GRID_DIRECTION_DESC:
    "El primer interruptor muestra/oculta la cuadrícula horizontal, el segundo interruptor muestra/oculta la cuadrícula vertical.",
  GRID_HORIZONTAL: "Renderizar cuadrícula horizontal",
  GRID_VERTICAL: "Renderizar cuadrícula vertical",
  LASER_HEAD: "Puntero láser",
  LASER_DESC:
    "Configura el color del puntero láser y la rapidez y distancia con que se desvanece su rastro.",
  LASER_COLOR: "Color del puntero láser",
  LASER_DECAY_TIME_NAME: "Tiempo de desvanecimiento del puntero láser",
  LASER_DECAY_TIME_DESC:
    "Tiempo de desvanecimiento del puntero láser en milisegundos. El valor predeterminado es 1000 (es decir, 1 segundo).",
  LASER_DECAY_LENGTH_NAME: "Longitud de desvanecimiento del puntero láser.",
  LASER_DECAY_LENGTH_DESC:
    "Longitud de desvanecimiento del puntero láser en puntos de línea. El valor predeterminado es 50.",
  LINKS_HEAD: "Enlaces, transclusión y pendientes (TODOs)",
  LINKS_HEAD_DESC:
    "En la sección 'Enlaces, transclusión y pendientes (TODOs)' de la Configuración de Excalidraw, puedes configurar cómo Excalidraw maneja los enlaces, las transclusiones y los elementos pendientes (TODO). Esto incluye opciones para abrir enlaces, gestionar paneles, mostrar enlaces con corchetes, personalizar prefijos de enlaces, manejar elementos pendientes (TODO) y más. ",
  LINKS_DESC:
    `${labelCTRL()}+CLICK on <code>[[Elementos de Texto]]</code> para abrirlos como enlaces. ` +
    "Si el texto seleccionado tiene más de un <code>[[enlace válido de Obsidian]]</code>, solo se abrirá el primero. " +
    "Si el texto comienza como un enlace web válido (es decir, <code>http" +
    "s://</code> o <code>http://</code>), entonces " +
    "el complemento lo abrirá en un navegador. " +
    "Cuando los archivos de Obsidian cambian, el <code>[[enlace]]</code> coincidente en tus bosquejos también cambiará. " +
    "Si no quieres que el texto cambie accidentalmente en tus bosquejos, usa <code>[[enlaces|con alias]]</code>.",
  DRAG_MODIFIER_NAME:
    "Teclas modificadoras para click de enlace y Arrastrar y Soltar(Drag&Drop)",
  DRAG_MODIFIER_GROUP_DESC:
    "Configura gestos para abrir enlaces y combinaciones de modificadores para clics y acciones de arrastrar y soltar.",
  LINK_OPENING_GESTURES_HEAD: "Gestos para abrir enlaces",
  LINK_OPENING_GESTURES_DESC:
    "Configura retrasos de pulsación prolongada y la apertura con doble clic en dibujos incrustados y el modo de vista.",
  WEB_BROWSER_DRAG_ACTION_DESC:
    "Elige modificadores para enlaces, imágenes, importaciones e incrustaciones arrastradas desde un navegador web.",
  LOCAL_FILE_DRAG_ACTION_DESC:
    "Elige modificadores para enlaces, imágenes, importaciones e incrustaciones arrastradas desde el sistema operativo.",
  INTERNAL_DRAG_ACTION_DESC:
    "Elige modificadores para enlaces, imágenes, imágenes a tamaño completo e incrustaciones arrastradas dentro de Obsidian.",
  PANE_TARGET_DESC:
    "Elige combinaciones de modificadores que determinan dónde se abren los enlaces.",
  MODIFIER_KEY_USAGE_NAME: "Configurar teclas modificadoras",
  MODIFIER_KEY_COMBINATIONS: "Combinaciones de modificadores",
  DRAG_MODIFIER_DESC:
    `Comportamiento de la tecla modificadora al hacer click en enlaces y arrastrar y soltar elementos. ` +
    `Excalidraw no validará tu configuración... presta atención para evitar configuraciones conflictivas. ` +
    `Estas configuraciones son diferentes para Apple y no Apple. Si usas Obsidian en múltiples plataformas, deberás realizar las configuraciones por separado. ` +
    `Los interruptores siguen el orden de ${
      DEVICE.isIOS || DEVICE.isMacOS
        ? "SHIFT, CMD, OPT, CONTROL."
        : "SHIFT, CTRL, ALT, META (Tecla de Windows)."
    }`,
  LONG_PRESS_DESKTOP_NAME: "Mantener presionado para abrir en escritorio",
  LONG_PRESS_DESKTOP_DESC:
    "Retraso en milisegundos para mantener presionado y abrir un bosquejo de Excalidraw incrustado en un archivo Markdown. ",
  LONG_PRESS_MOBILE_NAME: "Mantener presionado para abrir en móvil",
  LONG_PRESS_MOBILE_DESC:
    "Retraso en milisegundos para mantener presionado y abrir un bosquejo de Excalidraw incrustado en un archivo Markdown. ",
  DOUBLE_CLICK_LINK_OPEN_VIEW_MODE:
    "Permitir doble click para abrir enlaces en modo vista",

  FOCUS_ON_EXISTING_TAB_NAME: "Enfocar en pestaña existente",
  FOCUS_ON_EXISTING_TAB_DESC:
    "Al abrir un enlace, Excalidraw se enfocará en la pestaña existente si el archivo ya está abierto. " +
    "Habilitar esta configuración anula 'Reutilizar Panel Adyacente' cuando el archivo ya está abierto, excepto para la acción de la paleta de comandos 'Abrir el reverso de la nota de la imagen de excalidraw seleccionada'.",
  SECOND_ORDER_LINKS_NAME: "Mostrar enlaces de segundo orden",
  SECOND_ORDER_LINKS_DESC:
    "Muestra enlaces al hacer clic en un enlace en Excalidraw. Los enlaces de segundo orden son enlaces inversos que apuntan al enlace en el que se hizo click. " +
    "Al usar iconos de imagen para conectar notas similares, los enlaces de segundo orden te permiten acceder a notas relacionadas en un solo clic en lugar de dos. " +
    `Consulta el siguiente <a href="${URLs.YOUTUBE_COM_SHORTS_O_1LS9C6WBY}">Short de Youtube</a> para entender.`,
  ADJACENT_PANE_NAME: "Reutilizar panel adyacente",
  ADJACENT_PANE_DESC:
    `Cuando usas ${labelCTRL()}+${labelALT()} y haces click en un enlace en Excalidraw, por defecto el complemento lo abrirá en un panel nuevo. ` +
    "Al activar esta opción, Excalidraw buscará primero un panel ya abierto e intentará abrir el enlace ahí. " +
    "Excalidraw buscará el panel adyacente basándose en tu historial de foco/navegación, es decir, el panel de trabajo que estaba activo antes de que activaras Excalidraw. " +
    "activated Excalidraw.",
  MAINWORKSPACE_PANE_NAME: "Abrir en el espacio de trabajo principal",
  MAINWORKSPACE_PANE_DESC:
    `Cuando usas ${labelCTRL()}+${labelALT()} y haces click en un enlace en Excalidraw, por defecto el complemento lo abrirá en un panel nuevo en la ventana activa. ` +
    "Al activar esta opción, Excalidraw abrirá el enlace en un panel nuevo o ya existente en el espacio de trabajo principal. ",
  LINK_BRACKETS_NAME:
    "Mostrar <code>[[corchetes]]</code> alrededor de los enlaces",
  LINK_BRACKETS_DESC: `${
    "En el MODO VISTA PREVIA, al analizar elementos de texto, se colocarán corchetes alrededor de los enlaces. " +
    "Puedes anular esta configuración para un bosquejo específico agregando <code>"
  }${FRONTMATTER_KEYS["link-brackets"].name}: true/false</code> al frontmatter del archivo.`,
  LINK_PREFIX_NAME: "Link prefix",
  LINK_PREFIX_DESC: `${
    "En el MODO VISTA PREVIA, si el elemento de texto contiene un enlace, se precederá el texto con estos caracteres. " +
    "Puedes anular esta configuración para un bosquejo específico agregando <code>"
  }${FRONTMATTER_KEYS["link-prefix"].name}: "📍 "</code> al frontmatter del archivo.`,
  URL_PREFIX_NAME: "URL prefix",
  URL_PREFIX_DESC: `${
    "En el MODO VISTA PREVIA, si el elemento de texto contiene un enlace URL, se precederá el texto con estos caracteres. " +
    "Puedes anular esta configuración para un bosquejo específico agregando <code>"
  }${FRONTMATTER_KEYS["url-prefix"].name}: "🌐 "</code> al frontmatter del archivo.`,
  PARSE_TODO_NAME: "Analizar tareas pendientes",
  PARSE_TODO_DESC:
    "Convertir '- [ ] ' y '- [x] ' en casillas de verificación (checkbox) con y sin marca.",
  TODO_NAME: "Abrir ícono de tareas pendientes",
  TODO_DESC: "Ícono a usar para las tareas pendientes (sin completar).",
  DONE_NAME: "Ícono de tarea completada",
  DONE_DESC: "Ícono a usar para las tareas completadas.",
  HOVERPREVIEW_NAME: `Previsualización al pasar el mouse sin presionar la tecla ${labelCTRL()} `,
  HOVERPREVIEW_DESC:
    `<b><u>Activado::</u></b> En el <u>modo visualización</u> de Excalidraw, la previsualización de los enlaces wiki [[ejemplo]] se mostrará inmediatamente, sin necesidad de mantener presionada la tecla ${labelCTRL()} . ` +
    "En el <u>modo normal</u> de Excalidraw, , la previsualización se mostrará inmediatamente solo al pasar el mouse sobre el ícono de enlace azul en la esquina superior derecha del elemento.<br> " +
    `<b><u>Desactivado:</u></b> La previsualización solo se muestra si mantienes la tecla ${labelCTRL()} presionada mientras pasas el mouse sobre el enlace.`,
  LINKOPACITY_NAME: "Opacidad del ícono de enlace",
  LINKOPACITY_DESC:
    "Opacidad del ícono de enlace que aparece en la esquina superior derecha de un elemento. 1 es opaco, 0 es transparente.",
  LINK_CTRL_CLICK_NAME: `${labelCTRL()}+CLICK en texto con [[enlaces]] o [](enlaces) para abrirlos`,
  LINK_CTRL_CLICK_DESC:
    "Puedes desactivar esta función si interfiere con otras funciones de Excalidraw que quieras usar. Si " +
    `la desactivas, puedes usar ${labelCTRL()} + ${labelMETA()} o el ícono de enlace en la esquina superior derecha del elemento para abrir los enlaces.`,
  TRANSCLUSION_WRAP_NAME: "Comportamiento de ajuste de texto transcluido",
  TRANSCLUSION_WRAP_DESC:
    "El número especifica el recuento de caracteres donde el texto debe ajustarse. " +
    "Establece el comportamiento de ajuste de texto para el texto transcluido. Activa esta opción para forzar el ajuste " +
    "del texto (es decir, sin desbordamiento) o desactívala para un ajuste suave (en el espacio en blanco más cercano).",
  TRANSCLUSION_DEFAULT_WRAP_NAME:
    "Ajuste de texto predeterminado para transclusión",
  TRANSCLUSION_DEFAULT_WRAP_DESC:
    "Puedes establecer o anular manualmente la longitud del ajuste de texto usando el formato `![[página#^bloque]]{NÚMERO}`. " +
    "Normalmente no querrás establecer un valor predeterminado, ya que si transcluyes texto dentro de una nota adhesiva, Excalidraw se encargará automáticamente del ajuste. " +
    "Establece este valor en `0` si no deseas establecer un valor predeterminado. ",
  PAGE_TRANSCLUSION_CHARCOUNT_NAME:
    "Transclusión de página: máximo de caracteres",
  PAGE_TRANSCLUSION_CHARCOUNT_DESC:
    "El número máximo de caracteres a mostrar de la página al transcluir una página completa con el " +
    "formato ![[página de markdown]].",
  QUOTE_TRANSCLUSION_REMOVE_NAME:
    "Transclusión de citas: eliminar el '> ' inicial de cada línea",
  QUOTE_TRANSCLUSION_REMOVE_DESC:
    "Elimina el '> ' inicial de cada línea de la transclusión. Esto mejorará la legibilidad de las citas en transclusiones de solo texto.<br>" +
    "<b><u>Activado:</u></b> Elimina el '> ' inicial<br><b><u>Desactivado:</u></b> No elimina el '> ' inicial (tenga en cuenta que se seguirá eliminando de la primera línea debido a la funcionalidad de la API de Obsidian).",
  GET_URL_TITLE_NAME: "Usar oEmbed para resolver el título de la página",
  GET_URL_TITLE_DESC:
    "Usa <code>http" +
    "s://noembed" +
    ".com/embed?url=</code> para obtener el título de la página al soltar un enlace HTTPS en Excalidraw.",
  LINK_BEHAVIOR_HEAD: "Comportamiento de enlaces",
  LINK_BEHAVIOR_DESC:
    "Configura la sincronización, enlaces relacionados, vistas previas, clics y la búsqueda de títulos web.",
  LINK_USAGE_NAME: "Usar enlaces en Excalidraw",
  LINK_OPENING_HEAD: "Comportamiento de paneles y pestañas",
  LINK_OPENING_DESC:
    "Elige si los enlaces reutilizan, enfocan o cambian entre paneles, pestañas y el espacio de trabajo principal.",
  LINK_APPEARANCE_HEAD: "Apariencia de enlaces",
  LINK_APPEARANCE_DESC:
    "Configura corchetes, prefijos, iconos y opacidad al mostrar enlaces.",
  TODO_HEAD: "Tareas pendientes",
  TODO_GROUP_DESC:
    "Configura el análisis de tareas y los iconos para tareas abiertas y completadas.",
  TRANSCLUSION_HEAD: "Transclusiones de texto",
  TRANSCLUSION_DESC:
    "Configura límites de caracteres, ajuste de línea y limpieza de citas para texto Markdown transcluido.",
  PDF_TO_IMAGE: "PDF a Image",
  PDF_TO_IMAGE_SCALE_NAME: "Escala de conversión de PDF a imagen",
  PDF_TO_IMAGE_SCALE_DESC:
    "Establece la resolución de la imagen que se genera a partir de la página PDF. Una mayor resolución resultará en imágenes más grandes en la memoria y, por lo tanto, una mayor carga para tu sistema (rendimiento más lento), pero la imagen será más nítida. " +
    "Además, si quieres copiar páginas de PDF (como imágenes) a Excalidraw.com, un tamaño de imagen más grande podría exceder el límite de 2MB de Excalidraw.com.",
  EMBED_TOEXCALIDRAW_HEAD: "Incrustar archivos en Excalidraw",
  EMBED_TOEXCALIDRAW_DESC:
    "En la sección 'Incrustar archivos' de la Configuración de Excalidraw, puedes configurar cómo se incrustan varios tipos de archivos en Excalidraw. Esto incluye opciones para incrustar archivos Markdown interactivos, PDFs y archivos Markdown como imágenes.",
  MD_HEAD: "Incrustar Markdown en Excalidraw como imagen",
  MD_GROUP_DESC:
    "Configura las dimensiones, la fuente, los colores, los bordes y el CSS de los archivos Markdown renderizados como imágenes.",
  MD_EMBED_CUSTOMDATA_HEAD_NAME: "Archivos Markdown interactivos",
  MD_EMBED_CUSTOMDATA_GROUP_DESC:
    "Configura la edición y la apariencia predeterminada de futuras incrustaciones interactivas de Markdown.",
  MD_EMBED_DEFAULTS_CONTROL_NAME:
    "Valores predeterminados de apariencia de Markdown interactivo",
  MD_EMBED_CUSTOMDATA_HEAD_DESC: `Las siguientes configuraciones solo afectarán a futuras incrustaciones. Las incrustaciones actuales no se modificarán. La configuración del tema de los marcos incrustados se encuentra en la sección "Apariencia y comportamiento de Excalidraw`,
  MD_EMBED_SINGLECLICK_EDIT_NAME:
    "Un solo click para editar Markdown incrustado",
  MD_EMBED_SINGLECLICK_EDIT_DESC:
    "Haz un solo click en un archivo Markdown incrustado para editarlo. " +
    "Cuando está desactivado, el archivo Markdown se abrirá primero en modo de vista previa, y luego cambiará a modo de edición cuando hagas click en él nuevamente.",
  MD_TRANSCLUDE_WIDTH_NAME:
    "Ancho predeterminado de un documento Markdown transcluido",
  MD_TRANSCLUDE_WIDTH_DESC:
    "El ancho de la página Markdown. Esto afecta el ajuste de texto al incrustar párrafos largos y el ancho " +
    "del elemento de imagen. Puedes anular el ancho predeterminado de " +
    "un archivo incrustado usando la sintaxis <code>[[nombre-de-archivo#encabezado|ANCHOxALTURA_MÁXIMA]]</code> en la vista de Markdown, bajo archivos incrustados.",
  MD_TRANSCLUDE_HEIGHT_NAME:
    "Altura máxima predeterminada de un documento Markdown transcluido",
  MD_TRANSCLUDE_HEIGHT_DESC:
    "La imagen incrustada tendrá la altura que requiera el texto Markdown, pero no superará este valor." +
    "Puedes anular este valor editando el enlace de la imagen incrustada en la vista de Markdown con la siguiente sintaxis <code>[[nombre-de-archivo#^referencia-de-bloque|ANCHOxALTURA_MÁXIMA]]</code>.",
  MD_DEFAULT_FONT_NAME:
    "El tipo de letra de fuente predeterminado a usar para los archivos Markdown incrustados.",
  MD_DEFAULT_FONT_DESC:
    'Establece este valor en "Virgil" o "Cascadia" o en el nombre de archivo de una fuente válida <code>.ttf</code>, <code>.woff</code>, o <code>.woff2</code> por ejemplo <code>MiFuente.woff2</code> ' +
    "Puedes anular esta configuración añadiendo la siguiente clave de frontmatter al archivo Markdown incrustado: <code>excalidraw-font: fuente_o_nombre-de-archivo</code>",
  MD_DEFAULT_COLOR_NAME:
    "El color de fuente predeterminado a usar para los archivos Markdown incrustados.",
  MD_DEFAULT_COLOR_DESC:
    `Establece esto en cualquier nombre de color CSS válido, por ejemplo "steelblue" (<a href="${URLs.WWW_W3SCHOOLS_COM_COLORS_COLORS_NAMES_ASP}">nombres de colores</a>), o un color hexadecimal válido, por ejemplo "#e67700", ` +
    `o cualquier otra cadena de color CSS válida. Puedes anular esta configuración añadiendo la siguiente clave de frontmatter al archivo Markdown incrustado: <code>excalidraw-font-color: steelblue</code>`,
  MD_DEFAULT_BORDER_COLOR_NAME:
    "El color de borde predeterminado a usar para los archivos Markdown incrustados.",
  MD_DEFAULT_BORDER_COLOR_DESC:
    `Establece esto en cualquier nombre de color CSS válido, por ejemplo "steelblue" (<a href="${URLs.WWW_W3SCHOOLS_COM_COLORS_COLORS_NAMES_ASP}">nombres de colores</a>), o un color hexadecimal válido, por ejemplo "#e67700", ` +
    `o cualquier otra cadena de color CSS válida. Puedes anular esta configuración añadiendo la siguiente clave de frontmatter al archivo Markdown incrustado: <code>excalidraw-border-color: gray</code>. ` +
    `Deja el campo vacío si no quieres un borde. `,
  MD_CSS_NAME: "Archivo CSS",
  MD_CSS_DESC:
    "El nombre de archivo del CSS a aplicar a las incrustaciones de Markdown. Proporciona el nombre de archivo con la extensión (ej. 'md-embed.css'). El archivo CSS también puede ser un " +
    "archivo Markdown simple (ej. 'md-embed-css.md'), solo asegúrate de que el contenido esté escrito usando una sintaxis CSS válida. " +
    `Si necesitas ver el código HTML al que estás aplicando el CSS, abre la Consola de desarrollador de Obsidian (${DEVICE.isIOS || DEVICE.isMacOS ? "CMD+OPT+i" : "CTRL+SHIFT+i"}) y escribe el siguiente comando: ` +
    '"ExcalidrawAutomate.mostRecentMarkdownSVG". Esto mostrará el SVG más reciente generado por Excalidraw. ' +
    "Configurar la familia de fuentes en el CSS tiene limitaciones. Por defecto, solo las fuentes estándar de tu sistema operativo están disponibles (consulta el archivo README para más detalles). " +
    "Puedes añadir una fuente personalizada más allá de eso usando la configuración de arriba. " +
    'Puedes anular esta configuración CSS añadiendo la siguiente clave de frontmatter al archivo Markdown incrustado: "excalidraw-css: archivo_css_en_la_bóveda|fragmento_css".',
  EMBED_HEAD: "Incrustar Excalidraw en tus notas y exportar",
  EMBED_DESC: `En la configuración de "Incrustar y exportar", puedes configurar cómo se incrustan y exportan las imágenes y los bosquejos de Excalidraw en tus documentos. Las configuraciones clave incluyen elegir el tipo de imagen para la vista previa de Markdown (como SVG nativo o PNG), especificar el tipo de archivo a insertar en el documento (Excalidraw original, PNG o SVG) y gestionar el almacenamiento en caché de imágenes para incrustarlas en Markdown. También puedes controlar el tamaño de la imagen, si incrustar los bosquejos usando wikienlaces o enlaces Markdown y ajustar la configuración relacionada con los temas de imagen, colores de fondo y la integración de Obsidian. 
    Además, hay configuraciones para la autoexportación, que genera automáticamente archivos SVG y/o PNG que coinciden con el título de tus bosquejos de Excalidraw, manteniéndolos sincronizados con los cambios de nombre y eliminaciones de archivos.`,
  EMBED_PREVIEW_LINKS_HEAD: "Vistas previas, enlaces y Canvas",
  EMBED_PREVIEW_LINKS_DESC:
    "Elige los formatos de vista previa y de archivo insertado, los enlaces de origen, los marcadores de posición y las incrustaciones inmersivas en Canvas.",
  EMBED_CANVAS: "Soporte para Obsidian Canvas",
  EMBED_CANVAS_NAME: "Incrustación inmersiva",
  EMBED_CANVAS_DESC:
    "Oculta el borde y el fondo del nodo del Canvas al incrustar un bosquejo de Excalidraw en un Canvas. " +
    "Ten en cuenta que para un fondo completamente transparente en tu imagen, aún necesitarás configurar Excalidraw para que exporte las imágenes con fondo transparente.",
  EMBED_CACHING: "Caché de imágenes y optimización de renderizado",
  EMBED_CACHING_DESC:
    "Ajusta la concurrencia de renderizado y las cachés locales, elimina imágenes o copias de seguridad almacenadas y reutiliza vistas previas exportadas.",
  RENDERING_CONCURRENCY_NAME: "Concurrencia de renderizado de imágenes",
  RENDERING_CONCURRENCY_DESC:
    "Número de parallel workers(trabajadores paralelos) a usar para el renderizado de imágenes. Aumentar este número acelerará el proceso de renderizado, pero puede ralentizar el resto del sistema. " +
    "El valor predeterminado es 3. Puedes aumentar este número si tienes un sistema potente.",
  EXPORT_SUBHEAD: "Configuraciones de Exportación",
  EXPORT_SUBHEAD_DESC:
    "Configura el renderizado de PDF, los datos de escena exportados, las dimensiones, el tema y fondo, los valores predeterminados de PDF y las copias PNG/SVG automáticas.",
  EMBED_SIZING: "Tamaño de imagen",
  EMBED_SIZING_DESC:
    "Define las dimensiones predeterminadas de las imágenes incrustadas, la escala PNG y el margen de exportación.",
  EMBED_THEME_BACKGROUND: "Tema de la imagen y color de fondo",
  EMBED_THEME_BACKGROUND_DESC:
    "Elige el fondo y el tema de las imágenes exportadas y si las vistas previas siguen el tema de Obsidian.",
  EMBED_IMAGE_CACHE_NAME:
    "Guardar imágenes renderizadas y miniaturas en caché",
  EMBED_IMAGE_CACHE_DESC:
    "Guarda en este dispositivo las imágenes renderizadas para Markdown y las miniaturas de dibujos de Recursos visuales. Los dibujos en caché se actualizan cuando cambia el dibujo o alguno de los archivos de la bóveda de los que depende.",
  SCENE_IMAGE_CACHE_NAME:
    "Guardar bosquejos anidados de Excalidraw en caché en la escena",
  SCENE_IMAGE_CACHE_DESC:
    "Guarda los bosquejos anidados en caché para un renderizado más rápido. Esto acelerará el proceso de renderizado, especialmente si tienes muchos bosquejos anidados en tu escena. " +
    "Excalidraw identificará los cambios en los bosquejos anidados y en sus fuentes de archivos de la bóveda, y actualizará la caché en consecuencia. " +
    "Puede que quieras desactivar esta opción si sospechas que el caché no se está actualizando correctamente.",
  EMBED_IMAGE_CACHE_CLEAR: "Vaciar caché de imágenes",
  REFRESH_SCENE_IMAGES:
    "Actualizar la imagen seleccionada o todas las imágenes del dibujo actual",
  BACKUP_CACHE_CLEAR: "Eliminar copias de seguridad",
  BACKUP_CACHE_CLEAR_CONFIRMATION:
    "Esta acción eliminará todas las copias de seguridad de los bosquejos de Excalidraw. Las copias de seguridad se utilizan como medida de seguridad en caso de que tu archivo de bosquejo se dañe. Cada vez que abres Obsidian, el complemento elimina automáticamente las copias de seguridad de los archivos que ya no existen en tu Bóveda. ¿Estás seguro de que quieres borrar todas las copias de seguridad?",
  EMBED_REUSE_EXPORTED_IMAGE_NAME:
    "Si se encuentra, usar la imagen ya exportada para la vista previa",
  EMBED_REUSE_EXPORTED_IMAGE_DESC:
    `Esta configuración funciona en conjunto con la opción de <a href='#${
      TAG_AUTOEXPORT
    }'>Auto-exportar SVG/PNG</a>.Si hay una imagen exportada que coincide con el nombre del archivo del bosquejo ` +
    `disponible, se usará esa imagen en lugar de generar una vista previa al momento. Esto resultará en vistas previas más rápidas, especialmente si tienes muchos objetos incrustados en el bosquejo. Sin embargo, ` +
    `puede que tus últimos cambios no se muestren y la imagen no coincida automáticamente con el ` +
    `tema de Obsidian si lo has cambiado desde que se creó la exportación. Esta configuración solo se aplica a la incrustación de imágenes en documentos Markdown. ` +
    `Por diversas razones, el mismo enfoque no se puede usar para acelerar la carga de bosquejos con muchos objetos incrustados. Puedes ver una demostración <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG}/1.6.23" target='_blank'>aquí</a>.`,
  EMBED_PREVIEW_IMAGETYPE_NAME: "Tipo de imagen en la vista previa de Markdown",
  EMBED_PREVIEW_IMAGETYPE_DESC:
    "<b><u>SVG Nativo</u></b>: Alta calidad de imagen. Los sitios web incrustados, videos de YouTube, enlaces de Obsidian e imágenes externas incrustadas a través de una URL funcionarán. Las páginas de Obsidian incrustadas no<br>" +
    "<b><u>Imagen SVG</u></b>: Alta calidad de imagen. Los elementos incrustados e imágenes incrustadas a través de una URL solo tienen marcadores de posición; los enlaces no funcionan.<br>" +
    `<b><u>Imagen PNG</u></b>: Menor calidad de imagen, pero en algunos casos mejor rendimiento con bosquejos grandes. Los elementos incrustados e imágenes incrustadas a través de una URL solo tienen marcadores de posición; los enlaces no funcionan. Además, algunas de las <a href="${URLs.WWW_YOUTUBE_COM_WATCH_1}" target='_blank'>funciones de referencia de bloque de imagen</a> no funcionan con las incrustaciones PNG.`,
  PREVIEW_MATCH_OBSIDIAN_NAME:
    "Vista previa de Excalidraw para que coincida con el tema de Obsidian",
  PREVIEW_MATCH_OBSIDIAN_DESC:
    "La vista previa de la imagen en los documentos debe coincidir con el tema de Obsidian. Si está habilitado, cuando Obsidian esté en modo oscuro, las imágenes de Excalidraw se renderizarán en modo oscuro. " +
    "Cuando Obsidian esté en modo claro, Excalidraw también se renderizará en modo claro. Es posible que quieras desactivar 'Exportar imagen con fondo' para una apariencia más integrada con Obsidian.",
  EMBED_WIDTH_NAME:
    "Ancho predeterminado de la imagen incrustada (transcluida)",
  EMBED_WIDTH_DESC:
    "El ancho predeterminado de un bosquejo incrustado. Esto se aplica al modo de edición de vista en vivo y al modo de lectura, así como a las vistas previas al pasar el cursor. Puedes especificar un " +
    "ancho personalizado al incrustar una imagen usando el formato <code>![[bosquejo.excalidraw|100]]</code> o " +
    "<code>[[bosquejo.excalidraw|100x100]]</code>.",
  EMBED_HEIGHT_NAME:
    "Altura predeterminada de la imagen incrustada (transcluida)",
  EMBED_HEIGHT_DESC:
    "La altura predeterminada de un bosquejo incrustado. Esto se aplica al modo de edición de vista en vivo y al modo de lectura, así como a las vistas previas al pasar el cursor. Puedes especificar " +
    "una altura personalizada al incrustar una imagen usando el formato <code>![[bosquejo.excalidraw|100]]</code> o " +
    "<code>[[bosquejo.excalidraw|100x100]]</code>.",
  EMBED_TYPE_NAME: "Tipo de archivo a insertar en el documento",
  EMBED_TYPE_DESC:
    `Cuando incrustas una imagen en un documento usando la paleta de comandos, esta configuración especificará si Excalidraw debe incrustar el archivo original de Excalidraw ` +
    `o una copia PNG o SVG. Debes habilitar <a href='#${
      TAG_AUTOEXPORT
    }'>auto-exportar PNG / SVG</a> (ver abajo en Configuración de Exportación) para que esos tipos de imagen estén disponibles en el menú desplegable. Para los bosquejos que no tengan ` +
    `PNG o SVG correspondiente disponible, la acción de la paleta de comandos insertará un enlace roto. Tendrás que abrir el bosquejo original e iniciar la exportación manualmente. ` +
    `Esta opción no generará automáticamente archivos PNG/SVG, sino que simplemente hará referencia a los archivos ya existentes.`,
  EMBED_MARKDOWN_COMMENT_NAME: "Incrustar enlace al bosquejo como comentario",
  EMBED_MARKDOWN_COMMENT_DESC:
    "Incrusta el enlace al archivo original de Excalidraw como un enlace Markdown debajo de la imagen, ej:<code>%%[[bosquejo.excalidraw]]%%</code>.<br>" +
    "En lugar de añadir un comentario de Markdown, también puedes seleccionar la línea del SVG o PNG incrustado y usar la acción de la paleta de comandos: " +
    "'<code>Excalidraw: Abrir bosquejo de Excalidraw</code>' para abrir el bosquejo.",
  EMBED_WIKILINK_NAME: "Incrustar bosquejo usando un enlace Wiki",
  EMBED_WIKILINK_DESC:
    "<b><u>Activado:</u></b> Excalidraw incrustará un [[enlace wiki]].<br><b><u>Desactivado:</u></b> Excalidraw incrustará un [markdown](enlace).",
  EMBED_PLACEHOLDER_NAME: "Incrustar imagen de marcador de posición",
  EMBED_PLACEHOLDER_DESC:
    "Si está activado, incrusta una imagen de marcador de posición cuando no hay ningún dibujo. Si está desactivado, no se incrusta ninguna imagen.",
  EXPORT_PNG_SCALE_NAME: "Escala de la imagen exportada en PNG",
  EXPORT_PNG_SCALE_DESC: "La escala de tamaño de la imagen PNG exportada.",
  EXPORT_BACKGROUND_NAME: "Exportar imagen con fondo",
  EXPORT_BACKGROUND_DESC:
    "Si está desactivado, la imagen exportada será transparente.",
  EXPORT_PADDING_NAME: "Relleno de imagen",
  EXPORT_PADDING_DESC:
    "El relleno (en píxeles) alrededor de la imagen SVG o PNG exportada. El relleno se establece en 0 para las referencias clippedFrame" +
    "Si tienes líneas curvas cerca del borde de la imagen, es posible que se recorten durante la exportación. Puedes aumentar este valor para evitar el recorte. " +
    "También puedes anular esta configuración a nivel de archivo añadiendo la clave frontmatter <code>excalidraw-export-padding: 5<code>.",
  EXPORT_THEME_NAME: "Exportar imagen con el tema",
  EXPORT_THEME_DESC:
    "Exporta la imagen coincidiendo con el tema claro/oscuro de tu bosquejo. Si está desactivado, " +
    "los bosquejos creados en modo oscuro aparecerán como lo harían en modo claro.",
  EXPORT_EMBED_SCENE_NAME: "Incrustar escena en la imagen exportada",
  EXPORT_EMBED_SCENE_DESC:
    "Incrusta la escena de Excalidraw en la imagen exportada. Se puede anular a nivel de archivo añadiendo la clave frontmatter <code>excalidraw-export-embed-scene: true/false</code> . " +
    "La configuración solo surtirá efecto la próxima vez que (re)abras los bosquejos.",
  PDF_EXPORT_SETTINGS: "Configuración de exportación a PDF",
  PDF_EXPORT_SETTINGS_DESC:
    "Elige el tamaño de página, la orientación, la distribución, los márgenes, el color del papel y la alineación predeterminados del PDF.",
  PDF_EXPORT_DEFAULTS_CONTROL_NAME:
    "Diseño predeterminado de exportación a PDF",
  EXPORT_HEAD: "Configuración de auto-exportación",
  EXPORT_AUTOEXPORT_DESC:
    "Mantén sincronizados los archivos exportados y crea automáticamente variantes SVG, PNG, claras y oscuras.",
  SETTINGS_NAVIGATION_OPEN: "Abrir",
  SETTINGS_BREADCRUMB_ARIA: "Ruta de configuración",
  SETTINGS_RELATED_AUTOEXPORT_DESC:
    "Activa las copias automáticas PNG o SVG para que esos formatos estén disponibles en el menú del tipo de archivo insertado.",
  SETTINGS_RELATED_EMBED_TYPE_DESC:
    "Elige si se inserta Excalidraw, PNG o SVG al incrustar un bosquejo en un documento.",
  EXPORT_SYNC_NAME:
    "Mantiene los nombres de archivo .SVG y/o .PNG sincronizados con el archivo del bosquejo",
  EXPORT_SYNC_DESC:
    "Cuando está activado, el complemento actualizará automáticamente el nombre de los archivos .SVG y/o .PNG cuando el bosquejo en la misma carpeta (y con el mismo nombre) sea renombrado. " +
    "El complemento también eliminará automáticamente los archivos .SVG y/o .PNG cuando el bosquejo en la misma carpeta (y con el mismo nombre) sea eliminado. ",
  EXPORT_SVG_NAME: "Auto-exportar SVG",
  EXPORT_SVG_DESC:
    "Crea automáticamente una exportación SVG de tu bosquejo que coincida con el título de tu archivo. " +
    "El complemento guardará el archivo *.SVG en la misma carpeta que el bosquejo. " +
    "Incrustar el archivo .svg en tus documentos hace que tus incrustaciones sean independientes de la plataforma. " +
    "Mientras el interruptor de autoexportación esté activado, este archivo se actualizará cada vez que edites el bosquejo de Excalidraw con el nombre correspondiente. " +
    "Puedes anular esta configuración a nivel de archivo añadiendo la clave frontmatter <code>excalidraw-autoexport</code>. Los valores válidos para esta clave son " +
    "<code>none</code>,<code>both</code>,<code>svg</code>, y <code>png</code>.",
  EXPORT_PNG_NAME: "Auto-exportar PNG",
  EXPORT_PNG_DESC: "Igual que la autoexportación de SVG, pero para *.PNG",
  EXPORT_BOTH_DARK_AND_LIGHT_NAME: "Exportar imagen con tema oscuro y claro",
  EXPORT_BOTH_DARK_AND_LIGHT_DESC:
    "Cuando está habilitado, Excalidraw exportará dos archivos en lugar de uno: nombre-archivo.dark.png, nombre-archivo.light.png y/o nombre-archivo.dark.svg y nombre-archivo.light.svg<br>" +
    "Se exportarán archivos dobles tanto si la autoexportación de SVG o PNG (o ambos) está habilitada, como al hacer clic en exportar en una sola imagen.",
  COMPATIBILITY_HEAD: "Funciones de compatibilidad",
  COMPATIBILITY_DESC:
    "Solo debes habilitar estas funciones si tienes una razón de peso para querer trabajar con archivos de excalidraw.com en lugar de archivos Markdown. Muchas de las funciones del complemento no son compatibles con los archivos heredados. Un caso de uso típico sería si configuras tu bóveda sobre una carpeta de proyecto de Visual Studio Code y también quieres acceder a los bosquejos .excalidraw desde allí. Otro caso de uso podría ser usar Excalidraw en Logseq y Obsidian en paralelo.",
  DUMMY_TEXT_ELEMENT_LINT_SUPPORT_NAME: "Linter compatibility",
  DUMMY_TEXT_ELEMENT_LINT_SUPPORT_DESC:
    "Excalidraw es sensible a la estructura del archivo debajo de <code># Excalidraw Data</code>. La revisión automática de documentos (linting) puede crear errores en los datos de Excalidraw. " +
    "Si bien he hecho un esfuerzo para que la carga de datos sea resistente a los " +
    "cambios de lint, esta solución no es infalible.<br><mark>Lo mejor es evitar el linting o la modificación automática de documentos de Excalidraw usando otros complementos.</mark><br>" +
    "Usa esta configuración si, por buenas razones, has decidido ignorar mi recomendación y configuraste el linting para archivos de Excalidraw.<br> " +
    "La sección <code>## Text Elements</code> es sensible a las líneas vacías. Un enfoque de linting común es agregar una línea vacía después de los encabezados de sección. En el caso de Excalidraw, esto romperá o cambiará el primer elemento de texto de tu bosquejo. " +
    "Para solucionar esto, puedes habilitar esta configuración. Cuando está habilitada, Excalidraw agregará un elemento ficticio al inicio de <code>## Text Elements</code> que el linter puede modificar de forma segura.",
  PRESERVE_TEXT_AFTER_DRAWING_NAME: "Compatibilidad con Zotero y notas al pie",
  PRESERVE_TEXT_AFTER_DRAWING_DESC:
    "Preserva el texto después de la sección ## Bosquejo del archivo Markdown. Esto puede tener un impacto muy leve en el rendimiento al guardar bosquejos muy grandes.",
  SLIDING_PANES_NAME: "Soporte para el complemento Sliding Panes",
  SLIDING_PANES_DESC:
    "Necesitas reiniciar Obsidian para que este cambio surta efecto.<br>" +
    `Si usas el <a href="${URLs.GITHUB_COM_DEATHAU_SLIDING_PANES_OBSIDIAN}" target='_blank'>complemento Sliding Panes</a> ` +
    ", puedes habilitar esta configuración para que los bosquejos de Excalidraw funcionen con él.<br>" +
    "Ten en cuenta que el soporte de Excalidraw para Sliding Panes causa problemas de compatibilidad con los Workspaces(Espacios de Trabajo) de Obsidian.<br>" +
    "Ten en cuenta también que la función 'Stack Tabs' ya está disponible en Obsidian, lo que proporciona soporte nativo para la mayoría de las funcionalidades de Sliding Panes.",
  EXPORT_EXCALIDRAW_NAME: "Auto-exportar Excalidraw",
  EXPORT_EXCALIDRAW_DESC:
    "Igual que la autoexportación de SVG, pero para *.Excalidraw",
  SYNC_EXCALIDRAW_NAME:
    "Sincronizar *.excalidraw con la versión *.md del mismo bosquejo",
  SYNC_EXCALIDRAW_DESC:
    "Si la fecha de modificación del archivo *.excalidraw es más reciente que la fecha de modificación del archivo *.md, " +
    "entonces actualiza el bosquejo en el archivo .md basándose en el archivo .excalidraw.",
  COMPATIBILITY_MODE_NAME: "Nuevos bosquejos como archivos heredados",
  COMPATIBILITY_MODE_DESC:
    "⚠️ Habilita esto solo si sabes lo que estás haciendo. En el 99.9% de los casos NO querrás tener esto activado. " +
    "Al habilitar esta función, los bosquejos que crees con el icono de la barra, las acciones de la paleta de comandos " +
    "y el explorador de archivos serán todos archivos heredados *.excalidraw . Esta configuración también desactivará el mensaje de recordatorio " +
    "cuando abras un archivo heredado para editar.",
  LATEX_DEFAULT_NAME: "Fórmula LaTeX predeterminada para nuevas ecuaciones",
  LATEX_DEFAULT_DESC:
    "Deja vacío si no quieres una fórmula predeterminada. Puedes añadir formato predeterminado aquí, como <code>\\color{white}</code>.",
  LATEX_PREAMBLE_NAME:
    "Archivo preámbulo de LaTeX (¡Sensible a MAYÚSCULAS/minúsculas!)",
  LATEX_PREAMBLE_DESC:
    "Ruta de archivo completa al preámbulo; deja vacío para usar el predeterminado. Si el archivo no existe, esta opción será ignorada.<br><strong>Importante:</strong> Requiere recargar Obsidian para que el cambio surta efecto!",
  NONSTANDARD_HEAD: "Funciones no compatibles con Excalidraw.com",
  NONSTANDARD_DESC: `Estas configuraciones en la sección "Funciones no compatibles con Excalidraw.com" ofrecen opciones de personalización que van más allá de las funciones predeterminadas de Excalidraw.com. Estas funciones no están disponibles en excalidraw.com. Al exportar el bosquejo a Excalidraw.com, estas funciones se verán diferentes.
    Puedes configurar el número de lápices personalizados que se muestran junto al Menú de Obsidian en el lienzo, permitiéndote elegir entre una variedad de opciones. Además, puedes habilitar una opción de fuente local, que agrega una fuente local a la lista de fuentes en el panel de propiedades de elementos de texto. `,
  RENDER_TWEAK_HEAD: "Ajustes de renderizado",
  MAX_IMAGE_ZOOM_IN_NAME: "Resolución máxima de zoom en imágenes",
  MAX_IMAGE_ZOOM_IN_DESC:
    "Para ahorrar memoria y debido a que Apple Safari (Obsidian en iOS) tiene algunas limitaciones codificadas, excalidraw.com limita la resolución máxima de las imágenes y objetos grandes al hacer zoom. Puedes anular esta limitación usando un multiplicador. " +
    "Esto significa que multiplicas el límite establecido por defecto en Excalidraw; cuanto mayor sea el multiplicador, mejor será la resolución de zoom de la imagen y más memoria consumirá. " +
    "Te recomiendo experimentar con varios valores. Sabrás que has llegado al límite cuando al hacer zoom en una imagen PNG grande, esta desaparezca de la vista. El valor predeterminado es 1. Esta configuración no tiene efecto en iOS.",
  CUSTOM_PEN_HEAD: "Lápices personalizados",
  CUSTOM_PEN_NAME: "Número de lápices personalizados",
  CUSTOM_PEN_DESC:
    "Verás estos lápices junto al Menú de Obsidian en el lienzo. Puedes personalizarlos manteniendo presionado el botón del lápiz en el lienzo.",
  EXPERIMENTAL_HEAD: "Funcionalidades misceláneas",
  EXPERIMENTAL_DESC:
    "Configura los valores predeterminados de LaTeX, los indicadores de tipo de archivo, el comportamiento de la vista previa en vivo, las sugerencias de propiedades y la integración experimental de OCR con Taskbone.",
  EA_HEAD: "Excalidraw Automate",
  EA_GROUP_DESC:
    "Configura los scripts de Excalidraw Automate, el comportamiento de inicio y autoarranque, los enlaces de comandos y los ajustes expuestos por los scripts instalados.",
  EA_DESC:
    "ExcalidrawAutomate es una API de scripting y automatización para Excalidraw. Desafortunadamente, la documentación de la API es escasa. " +
    `Te recomiendo leer el archivo <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_BLOB_MASTER_DOCS_API_EXCALIDRAWAUTOMATE_D_TS}">ExcalidrawAutomate.d.ts</a>, ` +
    `visitar la página <a href="${URLs.ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN}">Cómo usar ExcalidrawAutomate</a> (aunque la información ` +
    `aquí no se ha actualizado en mucho tiempo), y finalmente, habilitar el sugeridor de campos que se encuentra abajo. El sugeridor de campos te mostrará las funciones disponibles, ` +
    `sus parámetros y una breve descripción mientras escribes. El sugeridor de campos es la documentación más actualizada de la API.`,
  FIELD_SUGGESTER_NAME: "Habilitar Sugeridor de Campos",
  FIELD_SUGGESTER_DESC:
    "El sugeridor de campos, tomado de los complementos Breadcrumbs y Templater, mostrará un menú de autocompletar " +
    "cuando escribas <code>excalidraw-</code> o <code>ea.</code> , con descripciones de las funciones como pistas para cada elemento en la lista.",
  ALLOW_JS_FILES_NAME: "Cargar archivos JavaScript desde la carpeta Scripts",
  ALLOW_JS_FILES_DESC:
    "Cuando está activado, Excalidraw Automate supervisa y ejecuta archivos <code>.js</code> en la carpeta Scripts y acepta un script de inicio <code>.js</code>. " +
    "De forma predeterminada, Obsidian Sync no sincroniza archivos que no sean Markdown, Obsidian no abre archivos <code>.js</code> para editarlos y el Explorador de archivos los oculta. Activa <b>Sincronizar todos los demás tipos</b> y <b>Mostrar todos los tipos de archivo</b> en Obsidian cuando sea necesario. Si existen scripts <code>.md</code> y <code>.js</code> con el mismo nombre, se utiliza el archivo Markdown.",
  STORE_SCRIPTS_AS_JS_NAME: "Guardar los scripts descargados como",
  STORE_SCRIPTS_AS_JS_DESC:
    "Elige el tipo de archivo local para las nuevas descargas y actualizaciones de la Biblioteca de scripts. Es independiente de si la fuente remota es <code>.md</code> o <code>.js</code>.",
  SCRIPT_FILE_EXTENSION_MARKDOWN: "Markdown (.md)",
  SCRIPT_FILE_EXTENSION_JAVASCRIPT: "JavaScript (.js)",
  MIGRATE_SCRIPT_FILES_NAME: "Mover archivos de script existentes",
  MIGRATE_SCRIPTS_TO_JS_BUTTON: "Mover scripts existentes a .js",
  MIGRATE_SCRIPTS_TO_MD_BUTTON: "Mover scripts existentes a .md",
  MIGRATE_SCRIPT_FILES_STATUS:
    "Se pueden mover {eligible} archivo(s) de script a {extension}. {skipped}",
  MIGRATE_SCRIPT_FILES_CONFIRM:
    "Haz una copia de seguridad de tu bóveda antes de continuar.<br><br>Se cambiará la extensión de <b>{count}</b> archivo(s) de script a <code>{extension}</code>. Se actualizarán las rutas de los scripts fijados. {startup} {skipped}",
  MIGRATE_SCRIPT_FILES_STARTUP_INCLUDED:
    "También se actualizarán el script de inicio configurado y su ajuste.",
  MIGRATE_SCRIPT_FILES_SKIPPED:
    "No se moverán {count} par(es) .md/.js con el mismo nombre.",
  MIGRATE_SCRIPT_FILES_SKIPPED_DETAILS:
    "Se omitieron {count} archivo(s) de script porque el destino ya existe:\n{files}",
  MIGRATE_SCRIPT_FILES_NONE:
    "No se encontraron archivos de script aptos para mover.",
  MIGRATE_SCRIPT_FILES_COMPLETE:
    "Se movieron {count} archivo(s) de script a {extension}.",
  MIGRATE_SCRIPT_FILES_FAILED:
    "No se pudieron mover los archivos de script. Los cambios completados se revirtieron cuando fue posible.",
  ENABLE_ONLOAD_SCRIPTS_NAME: "Habilitar scripts de carga",
  ENABLE_ONLOAD_SCRIPTS_CONFIRMATION:
    "Este archivo incluye un <code>excalidraw-onload-script</code>. ¿Quieres habilitar los scripts de carga?",
  ENABLE_ONLOAD_SCRIPTS_CONFIRM_ENABLE: "Habilitar scripts",
  ENABLE_ONLOAD_SCRIPTS_CONFIRM_DENY: "No permitir",
  ENABLE_ONLOAD_SCRIPTS_DESC:
    "Si está habilitado, Excalidraw ejecutará el <code>excalidraw-onload-script</code> a nivel de archivo en todos los dibujos que abras a partir de ahora, hasta que desactives esta opción. " +
    "Esto crea un riesgo si descargas archivos Markdown de fuentes desconocidas: un actor malicioso puede usar <code>excalidraw-onload-script</code> " +
    "para ejecutar cualquier comando en Obsidian y potencialmente transferir datos a internet. Actívalo solo si confías en el archivo y en su origen.",
  AUTOSTART_SCRIPT_PROMPT:
    "quiere ejecutarse automáticamente cada vez que abras un dibujo de Excalidraw. ¿Deseas permitirlo?",
  AUTOSTART_SCRIPT_PROMPT_MANAGE_HINT:
    'Puedes cambiar esto más tarde desde la paleta de comandos ("Scripts de inicio automático") o en Ajustes → Excalidraw Automate → Scripts de inicio automático.',
  AUTOSTART_SCRIPT_ALLOW: "Inicio automático",
  AUTOSTART_SCRIPT_DENY: "Solo manual",
  AUTOSTART_SCRIPT_ASK_LATER: "Preguntar cada vez",
  AUTOSTART_SCRIPTS_HEAD: "Scripts de inicio automático",
  AUTOSTART_SCRIPTS_DESC:
    "Los scripts aparecen aquí una vez que solicitan permiso para ejecutarse automáticamente cada vez que se abre un nuevo dibujo de Excalidraw (ejecutar el script una vez manualmente es lo que activa la solicitud). Puedes cambiar el ajuste de un script en cualquier momento.",
  AUTOSTART_SCRIPTS_EMPTY:
    "Ningún script ha solicitado permiso de inicio automático todavía.",
  AUTOSTART_SCRIPT_FAILED_WARNING:
    "Este script falló la última vez que intentó iniciarse automáticamente.",
  ENABLE_COMMAND_LINKS_NAME: "Habilitar enlaces de comandos (cmd://)",
  ENABLE_COMMAND_LINKS_CONFIRMATION:
    "Este enlace ejecuta un comando de Obsidian mediante <code>cmd://</code>. ¿Quieres habilitar los enlaces de comandos?",
  ENABLE_COMMAND_LINKS_CONFIRM_ENABLE: "Habilitar enlaces de comandos",
  ENABLE_COMMAND_LINKS_CONFIRM_DENY: "No permitir",
  ENABLE_COMMAND_LINKS_DESC:
    "Si está habilitado, Excalidraw permitirá que los enlaces que comienzan con <code>cmd://</code> ejecuten acciones del Command Palette de Obsidian en los dibujos que abras a partir de ahora, hasta que desactives esta opción. " +
    "Esto crea un riesgo si abres dibujos de fuentes desconocidas: un dibujo malicioso puede hacer que un clic normal ejecute comandos privilegiados. " +
    "Actívalo solo si confías en el archivo y en su origen.",
  STARTUP_SCRIPT_NAME: "Script de inicio",
  STARTUP_SCRIPT_JS_DISABLED:
    "Los scripts de inicio JavaScript están desactivados. Primero habilita los archivos JavaScript en la configuración de Excalidraw Automate.",
  STARTUP_SCRIPT_DESC:
    "Si está configurado, Excalidraw ejecutará el script al iniciar el complemento. Es útil para configurar hooks de Excalidraw Automate. Las rutas sin extensión utilizan un archivo Markdown; los archivos <code>.js</code> se aceptan cuando está habilitada la carga de archivos JavaScript.",
  STARTUP_SCRIPT_BUTTON_CREATE: "Crear script de inicio",
  STARTUP_SCRIPT_BUTTON_OPEN: "Abrir script de inicio",
  FILETYPE_NAME:
    "Muestra el indicador de tipo (✏️) para archivos excalidraw.md en el Explorador de archivos",
  FILETYPE_DESC:
    "Los archivos de Excalidraw recibirán un indicador usando el emoji o texto definido en la siguiente configuración.",
  FILETAG_NAME: "Establecer el indicador de tipo para archivos excalidraw.md",
  FILETAG_DESC: "El texto o emoji a mostrar como indicador de tipo.",
  INSERT_EMOJI: "Insertar un emoji",
  LIVEPREVIEW_NAME:
    "Incrustación de imágenes inmersiva en modo de edición de vista en vivo",
  LIVEPREVIEW_DESC:
    "Activa esta opción para admitir estilos de incrustación de imágenes como ![[bosquejo|ancho|estilo]] en el modo de edición de vista en vivo. " +
    "Esta configuración no afectará los documentos abiertos actualmente. Debes cerrar los documentos y volver a abrirlos " +
    "para que el cambio surta efecto.",
  FADE_OUT_EXCALIDRAW_MARKUP_NAME: "Desvanecer el marcado de Excalidraw",
  FADE_OUT_EXCALIDRAW_MARKUP_DESC:
    "En el modo de vista Markdown, la sección después del comentario de Markdown %% " +
    "se desvanece. El texto sigue ahí, pero la saturación visual se reduce. Ten en cuenta que puedes colocar el %% en la línea justo encima de # Text Elements, " +
    "en ese caso, todo el Markdown del bosquejo se desvanecerá, incluyendo # Text Elements. El efecto secundario es que no podrás hacer referencia a bloques de texto en otras notas Markdown que estén después de la sección de comentarios %% . Esto rara vez es un problema. " +
    "i necesitas editar el script Markdown de Excalidraw, simplemente cambia al modo de vista Markdown y elimina temporalmente el comentario %% .",
  EXCALIDRAW_PROPERTIES_NAME:
    "Cargar propiedades de Excalidraw en el sugeridor de Obsidian",
  EXCALIDRAW_PROPERTIES_DESC:
    "Muestra las propiedades de Excalidraw en las sugerencias de propiedades de Obsidian. Reinicia el complemento después de cambiar este ajuste. " +
    "En Obsidian 1.16 o posterior, el registro dura hasta que se descarga el complemento. Se conservan los tipos de propiedades ya guardados en la bóveda.",
  FONTS_HEAD: "Fuentes",
  FONTS_DESC:
    "Gestiona las fuentes de la bóveda, Google Fonts, los favoritos y los paquetes CJK sin conexión.",
  CUSTOM_FONT_HEAD: "Fuente local",
  ENABLE_FOURTH_FONT_NAME: "Activar la fuente adicional 1",
  ENABLE_FOURTH_FONT_DESC:
    "Habilitar esta opción añadirá una fuente local a la lista de fuentes en el panel de propiedades para elementos de texto. " +
    "Ten en cuenta que el uso de esta fuente local puede comprometer la independencia de la plataforma. " +
    "Los archivos que utilicen la fuente personalizada podrían renderizarse de forma diferente al ser abiertos en otra bóveda o en un momento posterior, dependiendo de la configuración de la fuente. " +
    "Además, la 4ta(cuarta) fuente se establecerá por defecto como la fuente del sistema en excalidraw.com o en otras versiones de Excalidraw.",
  ADDITIONAL_FONTS_NAME: "Colección de fuentes",
  ADDITIONAL_FONTS_DESC: "Elige qué fuentes registradas aparecen en el selector. Los dibujos conservan sus referencias al ocultar una fuente.",
  FONT_FILE_MISSING: "Falta el archivo de fuente",
  FONT_OPERATION_FAILED: "No se pudo completar la operación.",
  FONT_ASSET_FOLDER: "Carpeta de fuentes",
  FONT_NETWORK: "Descargas de fuentes",
  FONT_OFFLINE_ONLY: "Usar solo las fuentes disponibles",
  FONT_IMPORT_RESULT: "No se pudieron registrar o mover {count} archivos. Para fuentes variables, elige una variante fija. Se conservaron los archivos existentes.",
  FONT_POLICY_OFFLINE: "Usa las fuentes incluidas y las que ya están en tu bóveda. Las descargas de fuentes están desactivadas.",
  FONT_POLICY_MANUAL_NAME: "Descargar fuentes con antelación",
  FONT_POLICY_MANUAL: "Descarga fuentes de Google y CJK a tu bóveda desde los ajustes de fuentes.",
  FONT_POLICY_SESSION_NAME: "Cargar cuando se necesiten",
  FONT_POLICY_SESSION: "Descarga fuentes de Google y CJK cuando hagan falta. Obsidian puede reutilizar la caché del navegador. Los archivos de fuentes no se guardan en tu bóveda.",
  FONT_POLICY_CACHE_NAME: "Cargar y guardar cuando se necesiten",
  FONT_POLICY_CACHE: "Descarga fuentes de Google y CJK cuando hagan falta y guárdalas en tu bóveda.",
  FONT_SETUP_TITLE: "Configurar fuentes adicionales",
  FONT_SETUP_INTRO: "En esta configuración inicial puedes añadir archivos de fuentes de tu bóveda y guardar fuentes de Google y CJK para usarlas sin conexión.",
  FONT_SETUP_STEPS: "Pasos de configuración de fuentes",
  FONT_SETUP_STEP_TYPES: "Tipos de fuentes",
  FONT_SETUP_CHOOSE: "Elige tus fuentes",
  FONT_SETUP_CONTINUE: "Continuar",
  FONT_SETUP_LATER: "Configurar más tarde",
  FONT_SETUP_BACK: "Atrás",
  FONT_SETUP_FINISH: "Finalizar configuración",
  FONT_SETUP_DOWNLOAD_MODE: "Modo de descarga después de la configuración",
  FONT_SETUP_DOWNLOADS: "Descargar al finalizar la configuración",
  FONT_SETUP_RECOMMENDED_DESC: "Recomendado. Guarda las nueve para usarlas sin conexión.",
  FONT_SETUP_VAULT_DESC: "Añade archivos de fuentes de tu bóveda al selector.",
  FONT_KIND_BUILT_IN: "Fuentes integradas",
  FONT_KIND_BUILT_IN_DESC: "Incluidas y disponibles en Excalidraw.com.",
  FONT_KIND_CJK: "Fuentes CJK",
  FONT_KIND_CJK_DESC: "Caracteres chinos, japoneses y coreanos para la fuente manuscrita integrada.",
  FONT_KIND_COMPATIBLE: "Fuentes de Google compatibles con Excalidraw.com",
  FONT_KIND_COMPATIBLE_DESC: "Guárdalas en tu bóveda para usarlas sin conexión.",
  FONT_KIND_MORE_GOOGLE: "Más fuentes de Google",
  FONT_KIND_MORE_GOOGLE_DESC: "Excalidraw.com puede mostrarlas con una fuente alternativa.",
  FONT_KIND_VAULT: "Fuentes de la bóveda",
  FONT_KIND_VAULT_DESC: "Fuentes que añades desde archivos de tu bóveda.",
  FONT_KIND_LEGACY_VAULT_DESC: "Archivos de fuentes de tu bóveda, incluida tu fuente local anterior.",
  FONT_SYSTEM_TITLE: "Fuentes del sistema (este dispositivo)",
  FONT_SYSTEM_OVERVIEW: "Usa fuentes instaladas sin copiarlas a tu bóveda. Si otro dispositivo o visor SVG no tiene acceso a la misma variante, el texto y su distribución pueden cambiar.",
  FONT_SYSTEM_ACCESS_DESC: "Permite que Excalidraw liste las fuentes instaladas y lea sus archivos cuando sea necesario. Este acceso no sube, copia ni sincroniza la lista ni los archivos de fuentes.",
  FONT_SYSTEM_SHARING_DESC: "Los dibujos guardan el nombre de la variante seleccionada. Otros dispositivos necesitan acceso a la misma variante y versión. Si no, el texto puede cambiar de fuente y de distribución. Algunas fuentes instaladas, incluidas ciertas fuentes variables y colecciones, pueden no estar disponibles.",
  FONT_SYSTEM_SVG_DESC: "Los SVG usan las fuentes disponibles en el visor salvo que incluyan los datos de fuentes aptas. La incrustación está desactivada de forma predeterminada y puede incluir datos de fuentes en los archivos que compartas.",
  FONT_SYSTEM_UNSUPPORTED: "Obsidian no puede detectar las fuentes del sistema en este dispositivo. Añade un archivo de fuente a tu bóveda para usarlo aquí.",
  FONT_SYSTEM_ALLOW: "Permitir acceso a las fuentes del sistema",
  FONT_SYSTEM_REFRESH: "Actualizar fuentes del sistema",
  FONT_SYSTEM_SHOW: "Incluir fuentes del sistema en el selector",
  FONT_SYSTEM_SHOW_DESC: "Ocultar esta opción conserva las fuentes elegidas y permite que los dibujos existentes usen las fuentes a las que Excalidraw ya tiene acceso.",
  FONT_SYSTEM_EMBED: "Incrustar en SVG las fuentes del sistema aptas",
  FONT_SYSTEM_EMBED_DESC: "Activa esta opción solo si la licencia permite incrustar y compartir la fuente. Quien tenga el SVG podría extraer los datos de la fuente. Se excluyen las fuentes con permisos desconocidos o restrictivos.",
  FONT_SYSTEM_DISCONNECT: "Desconectar fuentes del sistema",
  FONT_SYSTEM_DISCONNECT_DESC: "Retira el acceso de Excalidraw en este dispositivo. Las referencias guardadas pueden usar una fuente alternativa.",
  FONT_SYSTEM_IDLE: "Las fuentes del sistema requieren tu permiso.",
  FONT_SYSTEM_LOADING: "Buscando fuentes instaladas…",
  FONT_SYSTEM_READY: "Las fuentes del sistema están disponibles en este dispositivo.",
  FONT_SYSTEM_EMPTY: "Obsidian no encontró fuentes del sistema accesibles.",
  FONT_SYSTEM_DENIED: "Obsidian denegó el acceso a las fuentes del sistema. Vuelve a intentarlo cuando haya acceso.",
  FONT_SYSTEM_FAILED: "No se pudieron cargar las fuentes del sistema. Vuelve a intentarlo con esta ventana visible.",
  FONT_SYSTEM_LABEL: "Sistema",
  FONT_SYSTEM_MANAGE: "Gestionar fuentes del sistema",
  FONT_SYSTEM_MANAGE_DESC: "Elige qué fuentes instaladas aparecen en el selector de este dispositivo.",
  FONT_SYSTEM_SEARCH: "Buscar fuentes del sistema",
  FONT_SYSTEM_MANAGE_EMPTY: "Actualiza las fuentes del sistema en los ajustes de fuentes para ver cuáles están disponibles.",
  FONT_SYSTEM_ACKNOWLEDGE: "He leído y entiendo estas limitaciones.",
  FONT_SYSTEM_INFO: "Acerca de las fuentes del sistema",
  FONT_SYSTEM_PICKER_MISSING: "Esta fuente del sistema no está disponible aquí. Comprueba el acceso o actualiza la lista en Configurar fuentes.",
  FONT_SYSTEM_EXPORT_WARNING: "Algunas fuentes del sistema no se incrustarán en el SVG. El texto puede verse distinto donde no estén disponibles.",
  FONT_SHARING: "Los dibujos guardan referencias a las fuentes. Si compartes un dibujo que usa fuentes personalizadas, quien lo abra necesita instalar esas mismas fuentes para verlo tal como lo diseñaste.",
  FONT_SHARING_WEB: "Excalidraw.com muestra las fuentes incluidas y las nueve fuentes de Google compatibles. Las fuentes de la bóveda y las demás fuentes de Google se muestran con una fuente alternativa.",
  FONT_MANAGE_DOWNLOADS: "Configurar la descarga de fuentes",
  FONT_SELECT_ALL: "Mostrar todas las fuentes filtradas",
  FONT_CLEAR_SELECTION: "Ocultar todas las fuentes filtradas",
  FONT_VAULT_PENDING: "Fuentes con cambios: {count}",
  FONT_VAULT_VARIABLE: "Fuente variable. Elige un archivo de estilo fijo para mostrarlo en el selector.",
  FONT_SETUP_FINISH_SAVE_ONE: "Finalizar y guardar 1 fuente",
  FONT_SETUP_FINISH_SAVE: "Finalizar y guardar {count} fuentes",
  FONT_SETUP_SAVE_CJK: "También se descargará la extensión CJK.",
  FONT_SETUP_MOVE_VAULT: "Los archivos seleccionados se moverán a la carpeta de fuentes.",
  FONT_SETUP_KEEP_LOCAL: "Tu fuente local se quedará en su carpeta actual.",
  FONT_CJK_DOWNLOAD_START: "Iniciando la descarga de fuentes CJK…",
  FONT_CJK_COPY_START: "Preparando la copia de fuentes CJK…",
  FONT_CJK_DOWNLOADING: "Descargando fuentes CJK · {done} de {total} subconjuntos",
  FONT_CJK_COPYING: "Copiando fuentes CJK · {done} de {total} subconjuntos",
  FONT_PICKER_SAVE_OFFLINE: "Guardar {font} para usar sin conexión",
  FONT_PICKER_ENABLE_DOWNLOADS: "Para descargar fuentes, cambia tu preferencia de descarga.",
  FONT_FILTER_VAULT: "Filtrar archivos de fuentes",
  FONT_DOWNLOADING: "Descargando {font}…",
  FONT_CJK_DOWNLOAD: "Descargar fuentes CJK",
  FONT_COMPATIBLE_STATUS: "{done} de {total} guardadas para uso sin conexión",
  FONT_COMPATIBLE_ALL_STORED: "Todas las fuentes compatibles están guardadas para su uso sin conexión.",
  FONT_MANAGE_OFFLINE: "Gestionar fuentes sin conexión",
  FONT_OFFLINE_LIST_DESC: "Elige qué fuentes guardar en tu bóveda. Los dibujos pueden usar una fuente alternativa si eliminas una descarga.",
  FONT_GOOGLE_PREVIEW_DESC: "Las vistas previas se cargan desde Google mientras exploras.",
  FONT_OFFLINE_CACHE_NOTE: "Tu configuración de descargas puede volver a guardar las fuentes que uses en tus dibujos.",
  FONT_FILTER_GOOGLE: "Buscar en Google Fonts",
  FONT_NO_GOOGLE_RESULTS: "No hay fuentes que coincidan.",
  FONT_STORE_OFFLINE: "Guardar sin conexión",
  FONT_LINKED_VAULT_FILE: "Archivos vinculados de la bóveda",
  FONT_OFFLINE_PENDING: "{save} para descargar · {remove} para eliminar",
  FONT_APPLY_CHANGES: "Aplicar cambios",
  FONT_OFFLINE_FAILED: "No se pudieron actualizar {count} fuentes. Inténtalo de nuevo.",
  FONT_OPEN_FOLDER: "Abrir carpeta de fuentes",
  FONT_CUSTOM_BADGE: "Personalizada",
  FONT_CUSTOM_BADGE_DESC: "Excalidraw.com puede mostrar las fuentes personalizadas con una fuente alternativa.",
  FONT_MOVE_FOLDER: "Mover carpeta",
  FONT_FOLDER_CONFLICT: "Elige una carpeta que no tenga subcarpetas de fuentes en conflicto.",
  FONT_FILTER_CATEGORY: "Categoría de fuente",
  FONT_FILTER_ALL_CATEGORIES: "Todas las categorías",
  FONT_FILTER_SERIF: "Con serifas",
  FONT_FILTER_SANS: "Sin serifas",
  FONT_FILTER_HANDWRITING: "Manuscrita",
  FONT_FILTER_MONOSPACE: "Monoespaciada",
  FONT_FILTER_DISPLAY: "Decorativa",
  FONT_FILTER_STORAGE: "Disponibilidad sin conexión",
  FONT_FILTER_ALL_STORAGE: "Cualquier estado",
  FONT_FILTER_OFFLINE: "Disponible sin conexión",
  FONT_FILTER_NOT_OFFLINE: "Sin copia sin conexión",
  FONT_CJK_STARTUP: "Opciones de inicio de CJK",
  FONT_DOWNLOAD_CATALOG: "Descargar catálogo",
  FONT_UPDATE_CATALOG: "Actualizar catálogo",
  FONT_MANAGE_VAULT: "Gestionar fuentes de la bóveda",
  FONT_SCANNING_VAULT: "Buscando fuentes en la bóveda…",
  FONT_MOVE_TO_FOLDER: "Mover a la carpeta de fuentes",
  FONT_VAULT_APPLYING: "Actualizando {path}…",
  FONT_VAULT_REGISTER_FAILED: "No se pudo añadir el archivo al selector. Prueba con un archivo de fuente compatible de estilo fijo.",
  FONT_VAULT_MOVE_CONFLICT: "Ya hay un archivo con ese nombre en el destino. Cambia el nombre de uno de los archivos y vuelve a intentarlo.",
  FONT_VAULT_MOVE_CHANGED: "El archivo o el destino ha cambiado. Vuelve a abrir la gestión de fuentes de la bóveda e inténtalo de nuevo.",
  FONT_VAULT_MOVE_FAILED: "Obsidian no pudo mover el archivo. Comprueba que se puede escribir en la carpeta de fuentes y vuelve a intentarlo.",
  FONT_CATALOG_UPDATING: "Actualizando catálogo…",
  FONT_CATALOG_UPDATED: "Catálogo actualizado.",
  FONT_CATALOG_CURRENT: "El catálogo ya está actualizado.",
  FONT_CATALOG_FAILED: "No se pudo actualizar el catálogo. Inténtalo de nuevo.",
  FONT_NO_VAULT_MATCHES: "No hay fuentes de la bóveda que coincidan.",
  FONT_VAULT_VISIBILITY: "Visibilidad en el selector",
  FONT_ALL_VAULT_FONTS: "Todas las fuentes de la bóveda",
  FONT_SHOWN_IN_PICKER: "Visibles en el selector",
  FONT_HIDDEN_FROM_PICKER: "Ocultas en el selector",
  FONT_FILE_OPTIONS: "Opciones del archivo",
  FONT_RETRY_OPERATION: "No se pudo completar. Inténtalo de nuevo.",
  FONT_GOOGLE_NAME: "Google Fonts",
  FONT_OFFER: "Mostrar en el selector",
  FONT_CJK_PROGRESS: "{done} de {total} subconjuntos · {mb} MB",
  FONT_IMPORT_DOWNLOADED: "Copiar recursos CJK existentes",
  FONT_ALLOW_SVG: "Incluir en SVG externos",
  FONT_SVG_EMBED_DESC: "Incluye el archivo de fuente para que el SVG muestre este texto en otros dispositivos.",
  FONT_SVG_EMBED_RESTRICTED: "Los permisos de esta fuente impiden incorporarla a los SVG exportados.",
  FONT_SVG_EMBED_FIXED_STYLE: "Usa un archivo de fuente de estilo fijo para incrustarlo en SVG.",
  FONT_SVG_EMBED_UNREADABLE: "No se pudieron leer los permisos de incrustación de este archivo.",
  FONT_RELINK: "Volver a vincular",
  FONT_CONFIRM_GOOGLE: "Confirmar coincidencia con Google Fonts",
  FONT_CONFIRM_GOOGLE_DESC: "Usa esta fuente regular para el identificador de Google solo si comprobaste que coinciden la tipografía y la versión. Otras aplicaciones pueden usar otra copia.",
  ADDITIONAL_FONT_SLOT: "Fuente adicional {number}",
  ADDITIONAL_FONT_EMPTY: "Sin fuente seleccionada",
  ADDITIONAL_FONT_MISSING: "Falta la fuente ({path})",
  CONFIGURE_FONTS: "Configurar fuentes",
  FOURTH_FONT_NAME: "Fuente adicional 1",
  FOURTH_FONT_DESC:
    "Selecciona un archivo de fuente .otf, .ttf, .woff o .woff2 de tu bóveda para usarlo como fuente local. " +
    "Si no se selecciona ningún archivo, Excalidraw usará la fuente Virgil por defecto. " +
    "Para un rendimiento óptimo, se recomienda usar un archivo .woff2, ya que Excalidraw solo codificará los glifos necesarios al exportar imágenes a SVG. " +
    "Otros formatos de fuente incrustarán la fuente completa en el archivo exportado, lo que podría resultar en tamaños de archivo significativamente mayores.",
  OFFLINE_CJK_NAME:
    "Soporte de fuentes CJK (chino, japonés y coreano) sin conexión",
  OFFLINE_CJK_GROUP_DESC:
    "Conserva la carpeta CJK anterior y elige qué idiomas instalados se cargan al iniciar.",
  OFFLINE_CJK_DESC: `<strong>Los cambios que hagas aquí solo se aplicarán después de reiniciar Obsidian.</strong><br>
     Excalidraw.com ofrece fuentes CJK (chino, japonés, coreano) escritas a mano. Por defecto, estas fuentes no se incluyen en el complemento de forma local, sino que se obtienen de internet. 
     Si prefieres que Excalidraw funcione completamente sin conexión a internet, puedes descargar los <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RAW_REFS_HEADS_MASTER_ASSETS_EXCALIDRAW_FONTS_ZIP}" target="_blank">archivos de fuentes necesarios desde GitHub</a>.
     Después de descargarlos, descomprime el contenido en una carpeta dentro de tu Bóveda.<br>
     La precarga de fuentes afectará el rendimiento al iniciar. Por esta razón, puedes seleccionar qué fuentes cargar.`,
  CJK_ASSETS_FOLDER_NAME:
    "Carpeta de fuentes CJK (¡Sensible a MAYÚSCULAS/minúsculas!)",
  CJK_ASSETS_FOLDER_DESC: `Puedes establecer la ubicación de la carpeta de fuentes CJK aquí. Por ejemplo, podrías elegir colocarla en una carpeta llamada <code>Excalidraw/Fuentes CJK</code>.<br><br>
    <strong>Importante:</strong> ¡No establezcas esta carpeta en la raíz de tu Bóveda! No coloques otras fuentes en esta carpeta.<br><br>
    <strong>Nota:</strong> Si usas Obsidian Sync y quieres sincronizar estos archivos de fuentes en tus dispositivos, asegúrate de que Obsidian Sync esté configurado para sincronizar "Todos los demás tipos de archivo"`,
  LOAD_CHINESE_FONTS_NAME: "Cargar fuentes chinas desde el archivo al inicio",
  LOAD_JAPANESE_FONTS_NAME:
    "Cargar fuentes japonesas desde el archivo al inicio",
  LOAD_KOREAN_FONTS_NAME: "Cargar fuentes coreanas desde el archivo al inicio",
  SCRIPT_SETTINGS_HEAD: "Configuración para scripts instalados",
  SCRIPT_SETTINGS_DESC:
    "Algunos de los scripts de Excalidraw Automate incluyen configuraciones. Las configuraciones están organizadas por script. Solo se harán visibles en esta lista después de que hayas ejecutado el script recién descargado al menos una vez.",
  TASKBONE_HEAD: "Reconocimiento Óptico de Caracteres de Taskbone",
  TASKBONE_GROUP_DESC:
    "Configura el servicio opcional de OCR en línea Taskbone para extraer texto que se pueda buscar de dibujos e imágenes.",
  TASKBONE_DESC:
    "Esta es una integración experimental del reconocimiento óptico de caracteres en Excalidraw. Ten en cuenta que Taskbone es un servicio externo independiente y no es proporcionado por Excalidraw ni por el proyecto del complemento Excalidraw-Obsidian. " +
    "El servicio de OCR capturará texto legible de las líneas de dibujo a mano alzada y de las imágenes incrustadas en tu lienzo y colocará el texto reconocido en el frontmatter de tu bosquejo, así como en el portapapeles. " +
    "Tener el texto en el frontmatter te permitirá buscar su contenido en Obsidian. " +
    "Ten en cuenta que el proceso de extracción de texto de la imagen no se realiza de forma local, sino a través de una API en línea. El servicio de Taskbone almacena la imagen en sus servidores solo durante el tiempo necesario para la extracción de texto. Sin embargo, si esto es un inconveniente para ti, por favor no uses esta función.",
  TASKBONE_ENABLE_NAME: "Habilitar Taskbone",
  TASKBONE_ENABLE_DESC:
    `Al habilitar este servicio, aceptas los <a href="${URLs.WWW_TASKBONE_COM_LEGAL_TERMS}" target='_blank'>Términos y Condiciones</a> y la ` +
    `<a href="${URLs.WWW_TASKBONE_COM_LEGAL_PRIVACY}" target='_blank'>Política de Privacidad</a> de Taskbone.`,
  TASKBONE_APIKEY_NAME: "Clave API(API Key) de Taskbone",
  TASKBONE_APIKEY_DESC:
    `Taskbone ofrece un servicio gratuito con un número razonable de escaneos al mes. Si quieres usar esta función con más frecuencia, o si quieres apoyar ` +
    `al desarrollador de Taskbone (como puedes imaginar, no existe el 'gratis', proporcionar este increíble servicio de OCR le cuesta dinero al desarrollador de Taskbone), ` +
    `puedes comprar una clave API(API Key) de pago en <a href="${URLs.WWW_TASKBONE_COM}" target='_blank'>taskbone.com</a>. En caso de que hayas comprado una clave, simplemente sobrescribe esta clave API(API Key) gratuita generada automáticamente con tu clave de pago.`,

  //HotkeyEditor
  HOTKEY_PRESS_COMBO_NANE: "Presiona tu combinación de atajos",
  HOTKEY_PRESS_COMBO_DESC:
    "Por favor, presiona la combinación de teclas deseada para el atajo.",
  HOTKEY_BUTTON_ADD_OVERRIDE: "Agregar nueva sobrescritura de atajo",
  HOTKEY_BUTTON_REMOVE: "Eliminar atajo",

  //openDrawings.ts
  SELECT_FILE: "Selecciona un archivo y luego presiona Enter.",
  SELECT_COMMAND: "Selecciona un comando y luego presiona Enter.",
  SELECT_FILE_WITH_OPTION_TO_SCALE: `Selecciona un archivo y luego presiona ENTER, o ${labelSHIFT()}+${labelMETA()}+ENTER para insertar a escala del 100%`,
  NO_MATCH: "Ningún archivo coincide con tu búsqueda.",
  NO_MATCHING_COMMAND: "Ningún comando coincide con tu búsqueda.",
  SELECT_FILE_TO_LINK:
    "Selecciona el archivo para el que quieres insertar el enlace.",
  SELECT_COMMAND_PLACEHOLDER:
    "Selecciona el comando para el que quieres insertar el enlace.",
  SELECT_DRAWING: "Selecciona el bosquejo que quieres insertar.",
  TYPE_FILENAME: "Escribe el nombre del bosquejo para seleccionar.",
  SELECT_FILE_OR_TYPE_NEW:
    "Selecciona un bosquejo existente o escribe el nombre de uno nuevo y luego presiona Enter.",
  SELECT_TO_EMBED:
    "Selecciona el bosquejo para insertar en el documento activo.",
  SELECT_MD: "Selecciona el documento Markdown que quieres insertar",

  //SelectCard.ts
  TYPE_SECTION: "Escribe el nombre de la sección para seleccionar.",
  SELECT_SECTION_OR_TYPE_NEW:
    "Selecciona una sección existente o escribe el nombre de una nueva y luego presiona Enter.",
  INVALID_SECTION_NAME: "Nombre de sección inválido.",
  EMPTY_SECTION_MESSAGE:
    "Escribe el nombre de la sección y presiona Enter para crear una nueva.",

  //EmbeddedFileLoader.ts
  INFINITE_LOOP_WARNING:
    "ADVERTENCIA DE EXCALIDRAW\nCarga de imágenes incrustadas abortada debido a un bucle infinito en el archivo:\n",

  //Scripts.ts
  SCRIPT_EXECUTION_ERROR:
    "Error de ejecución del script. Por favor, revisa la consola del desarrollador para ver el mensaje de error.",

  //ExcalidrawViewUtils.ts
  MARKER_FRAME_RENDERING_DISABLED_NOTICE:
    "Hay marker-frames (marcos de marcador) ocultos en la escena.",
  //DRAWING_HAS_BACK_OF_THE_CARD: "Hay notas en el reverso de este dibujo.",

  //ExcalidrawData.ts
  FONT_LOAD_SLOW:
    "Cargando fuentes...\n\n Esto está tomando más tiempo de lo esperado. Si este retraso ocurre regularmente, puedes descargar las fuentes de forma local en tu Bóveda. \n\n" +
    "(Click_izquierdo=para-descartar,Click_derecho=para-más-información).",
  FONT_INFO_TITLE:
    "A partir de la versión 2.5.3, las fuentes se cargan desde internet.",
  FONT_INFO_DETAILED: `
      <p>
        Para mejorar el tiempo de inicio de Obsidian y gestionar la gran <strong>familia de fuentes CJK</strong>, 
        moví las fuentes CJK del archivo <code>main.js</code> del complemento. Ahora, las fuentes CJK se cargarán desde internet por defecto.
        Esto no debería causar problemas, ya que Obsidian almacena estos archivos en caché después del primer uso.
      </p>
      <p>
        Si prefieres mantener Obsidian 100% local o experimentas problemas de rendimiento, puedes descargar los archivos de fuentes.
      </p>
      <h3>Instrucciones:</h3>
      <ol>
        <li>Descarga las fuentes desde <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RAW_REFS_HEADS_MASTER_ASSETS_EXCALIDRAW_FONTS_ZIP}">GitHub</a>.</li>
        <li>Descomprime y copia los archivos en una carpeta de tu Bóveda (por defecto: <code>Excalidraw/${CJK_FONTS}</code>; los nombres de las carpetas son sensibles a MAYÚSCULAS y minúsculas).</li>
        <li><mark>NO</mark> configures esta carpeta como la raíz de la Bóveda ni la combines con otras fuentes locales.</li>
      </ol>
      <h3>Para usuarios de Obsidian Sync:</h3>
      <p>
        Asegúrate de que Obsidian Sync esté configurado para sincronizar "Todos los demás tipos de archivo" o descarga y descomprime el archivo en todos los dispositivos.
      </p>
      <h3>Nota:</h3>
      <p>
        Si este proceso te parece complicado, por favor, envía una solicitud de función a Obsidian.md para que den soporte a los archivos de recursos en la carpeta del complemento. 
        Actualmente, solo se admite un único <code>main.js</code>, lo que resulta en archivos grandes y tiempos de inicio lentos para complementos complejos como Excalidraw. 
        Te pido disculpas por los inconvenientes.
      </p>
    `,

  //ObsidianMenu.tsx
  GOTO_FULLSCREEN: "Ir a modo de pantalla completa",
  EXIT_FULLSCREEN: "Salir de modo de pantalla completa",
  TOGGLE_FULLSCREEN: "Alternar modo de pantalla completa",
  TOGGLE_DISABLEBINDING:
    "Alternar para invertir el comportamiento de enlace predeterminado",
  TOGGLE_FRAME_RENDERING: "Alternar renderizado de marco(frame)",
  TOGGLE_FRAME_CLIPPING: "Alternar recorte de marco(frame)",
  OPEN_LINK_CLICK: "Abrir Enlace",
  OPEN_LINK_PROPS: "Abrir el editor de enlaces de imagen o de fórmulas-LaTeX",

  //IFrameActionsMenu.tsx
  NARROW_TO_HEADING: "Limitar a encabezado...",
  PIN_VIEW: "Fijar vista",
  DO_NOT_PIN_VIEW: "No fijar vista",
  NARROW_TO_BLOCK: "Limitar a bloque...",
  SHOW_ENTIRE_FILE: "Mostrar archivo completo",
  SELECT_SECTION: "Seleccionar sección del documento",
  SELECT_VIEW: "Seleccionar vista desde la base",
  ZOOM_TO_FIT: "Zoom para ajustar",
  RELOAD: "Recargar enlace original",
  OPEN_IN_BROWSER: "Abrir enlace actual en el navegador",
  PROPERTIES: "Propiedades",
  COPYCODE: "Copiar fuente al portapapeles",

  //EmbeddableSettings.tsx
  ES_TITLE: "Configuración de elementos incrustables",
  ES_RENAME: "Renombrar archivo",
  ES_ZOOM: "Escala del contenido incrustado",
  ES_YOUTUBE_START: "Tiempo de inicio de YouTube",
  ES_YOUTUBE_START_DESC: "ss, mm:ss, hh:mm:ss",
  ES_YOUTUBE_START_INVALID:
    "El tiempo de inicio de YouTube es inválido. Por favor, revisa el formato e inténtalo de nuevo.",
  ES_FILENAME_VISIBLE: "Nombre de archivo visible",
  ES_BACKGROUND_HEAD: "Color de fondo de la nota incrustada",
  ES_BACKGROUND_DESC_INFO:
    "Haz click aquí para más información sobre los colores",
  ES_BACKGROUND_DESC_DETAIL:
    "El color de fondo afecta solo al modo de vista previa del incrustado de Markdown. Al editar, sigue el tema claro/oscuro de Obsidian, según lo establecido para la escena (a través de la propiedad del documento) o en la configuración del complemento. El color de fondo tiene dos capas: el color de fondo del elemento (capa inferior) y un color encima (capa superior). Seleccionar 'Coincidir con el color de fondo del elemento' significa que ambas capas siguen el color del elemento. Seleccionar 'Coincidir con el lienzo' o un color de fondo específico mantiene la capa de fondo del elemento. Establecer la opacidad (ej., 50%) mezcla el lienzo o el color seleccionado con el color de fondo del elemento. Para eliminar la capa de fondo del elemento, establece el color del elemento en transparente en el editor de propiedades de Excalidraw. Esto hace que solo la capa superior sea efectiva.",
  ES_BACKGROUND_MATCH_ELEMENT: "Coincidir con el color de fondo del elemento",
  ES_BACKGROUND_MATCH_CANVAS: "Coincidir con el color de fondo del lienzo",
  ES_BACKGROUND_COLOR: "Color de fondo",
  ES_BORDER_HEAD: "Color del borde de la nota incrustada",
  ES_BORDER_COLOR: "Color del borde",
  ES_BORDER_MATCH_ELEMENT: "Coincidir con el color del borde del elemento",
  ES_BACKGROUND_OPACITY: "Opacidad del fondo",
  ES_BORDER_OPACITY: "Opacidad del borde",
  ES_EMBEDDABLE_SETTINGS: "Configuración de incrustables de Markdown",
  ES_USE_OBSIDIAN_DEFAULTS: "Usar los valores predeterminados de Obsidian",
  ES_ZOOM_100_RELATIVE_DESC:
    "El botón ajustará la escala del elemento para que muestre el contenido al 100% en relación con el nivel de zoom actual de tu lienzo.",
  ES_ZOOM_100: "100% Relativo",

  //Prompts.ts
  PROMPT_FILE_DOES_NOT_EXIST: "El archivo no existe. ¿Quieres crearlo?",
  PROMPT_ERROR_NO_FILENAME:
    "Error: El nombre de archivo para un archivo nuevo no puede estar vacío",
  PROMPT_ERROR_DRAWING_CLOSED:
    "Error desconocido. Parece que tu bosquejo se cerró o el archivo no se encuentra.",
  PROMPT_TITLE_NEW_FILE: "Nuevo Archivo",
  PROMPT_TITLE_CONFIRMATION: "Confirmación",
  PROMPT_BUTTON_CREATE_EXCALIDRAW: "Crear EX",
  PROMPT_BUTTON_CREATE_EXCALIDRAW_ARIA:
    "Crear bosquejo de Excalidraw y abrir en una nueva pestaña",
  PROMPT_BUTTON_CREATE_MARKDOWN: "Crear MD",
  PROMPT_BUTTON_CREATE_MARKDOWN_ARIA:
    "Crear documento de Markdown y abrir en una nueva pestaña",
  PROMPT_BUTTON_EMBED_MARKDOWN: "Incrustar MD",
  PROMPT_BUTTON_EMBED_MARKDOWN_ARIA:
    "Reemplazar el elemento seleccionado con un documento de Markdown incrustado",
  PROMPT_BUTTON_NEVERMIND: "No importa",
  PROMPT_BUTTON_OK: "OK",
  PROMPT_BUTTON_CANCEL: "Cancelar",
  PROMPT_BUTTON_CLOSE: "Cerrar",
  PROMPT_BUTTON_INSERT_LINE: "Insertar nueva línea",
  PROMPT_BUTTON_INSERT_SPACE: "Insertar espacio",
  PROMPT_BUTTON_INSERT_LINK: "Insertar enlace Markdown a un archivo",
  PROMPT_BUTTON_UPPERCASE: "Mayúsculas",
  PROMPT_BUTTON_SPECIAL_CHARS: "Carácteres especiales",
  PROMPT_SELECT_TEMPLATE: "Selecciona una plantilla",
  PROMPT_BLANK_DRAWING: "Dibujo en blanco",
  LATEX_SUITE_PLUGIN_SUGGESTION:
    "Install the 'Latex Suite' plugin from Obsidian Community Plugins to enable live preview as you type your equation.",

  //ModifierKeySettings
  WEB_BROWSER_DRAG_ACTION: "Acción de arrastrar desde el navegador web",
  LOCAL_FILE_DRAG_ACTION:
    "Acción de arrastrar archivo local del sistema operativo",
  INTERNAL_DRAG_ACTION: "Acción de arrastrar interna de Obsidian",
  PANE_TARGET: "Comportamiento al hacer click en un enlace",
  DEFAULT_ACTION_DESC:
    "En caso de que ninguna de las combinaciones se aplique, la acción predeterminada para este grupo es: ",

  //FrameSettings.ts
  FRAME_SETTINGS_TITLE: "Configuración de marcos(frames)",
  FRAME_SETTINGS_ENABLE: "Habilitar marcos(frames)",
  FRAME_SETTIGNS_NAME: "Mostrar nombre del marco(frame)",
  FRAME_SETTINGS_OUTLINE: "Mostrar contorno del marco(frame)",
  FRAME_SETTINGS_CLIP: "Habilitar recorte de marco(frame)",

  //InsertPDFModal.ts
  IPM_PAGES_TO_IMPORT_NAME: "Páginas para importar",
  IPM_PAGES_TO_IMPORT_DESC: "P. ej.: 1,3-5,7,9-10",
  IPM_SELECT_PAGES_TO_IMPORT: "Por favor, selecciona las páginas para importar",
  IPM_ADD_BORDER_BOX_NAME: "Añadir recuadro de borde",
  IPM_ADD_FRAME_NAME: "Añadir página a un marco(frame)",
  IPM_ADD_FRAME_DESC:
    "Para un manejo más fácil, recomiendo bloquear la página dentro del marco(frame). " +
    "Sin embargo, si bloqueas la página dentro del marco(frame), la única forma de desbloquearla es hacer click derecho en el marco(frame), seleccionar 'eliminar elementos del marco(frame)' y luego desbloquear la página.",
  IPM_GROUP_PAGES_NAME: "Agrupar páginas",
  IPM_GROUP_PAGES_DESC:
    "Esto agrupará todas las páginas en un solo grupo. Se recomienda si bloqueas las páginas después de la importación, ya que será más fácil desbloquear el grupo más tarde que desbloquear una por una.",
  IPM_SELECT_PDF: "Por favor, selecciona un archivo PDF",

  //Utils.ts
  UPDATE_AVAILABLE: `Hay una versión más nueva de Excalidraw disponible en los Complementos de la Comunidad.\n\nEstás usando la versión ${PLUGIN_VERSION}.\nLa última versión es `,
  SCRIPT_UPDATES_AVAILABLE: `Hay actualizaciones de scripts disponibles; revisa la tienda de scripts.\n\n${DEVICE.isDesktop ? `Este mensaje está disponible en console.log (${DEVICE.isMacOS ? "CMD+OPT+i" : "CTRL+SHIFT+i"})\n\n` : ""}Solo se comprueban las actualizaciones de los scripts de la comunidad guardados bajo la carpeta Downloaded. Las copias situadas en otros lugares de la carpeta de scripts se ignoran.`,
  ERROR_PNG_EXPORT: "No se pudo exportar el PNG.",
  ERROR_PNG_TOO_LARGE:
    "Este PNG es demasiado grande para exportarlo. Prueba con una escala menor, una selección más pequeña o SVG.",

  //modifierkeyHelper.ts
  // WebBrowserDragAction
  WEB_DRAG_IMPORT_IMAGE: "Importar imagen a la Bóveda",
  WEB_DRAG_IMAGE_URL: "Insertar imagen o miniatura de YouTube con URL",
  WEB_DRAG_LINK: "Insertar enlace",
  WEB_DRAG_EMBEDDABLE: "Insertar marco(frame) interactivo",

  // LocalFileDragAction
  LOCAL_DRAG_IMPORT:
    "Importar archivo externo o reutilizar archivo existente si la ruta es de la Bóveda",
  LOCAL_DRAG_IMAGE:
    "Insertar imagen: con URI local o enlace interno si es de la Bóveda",
  LOCAL_DRAG_LINK:
    "Insertar enlace: URI local o enlace interno si es de la Bóveda",
  LOCAL_DRAG_EMBEDDABLE:
    "Insertar marco(frame) interactivo: URI local o enlace interno si es de la Bóveda",

  // InternalDragAction
  INTERNAL_DRAG_IMAGE: "Insertar Imagen",
  INTERNAL_DRAG_IMAGE_FULL: "Insertar Imagen al 100%",
  INTERNAL_DRAG_LINK: "Insertar Enlace",
  INTERNAL_DRAG_EMBEDDABLE: "Insertar Marco(frame) Interactivo",

  // LinkClickAction
  LINK_CLICK_ACTIVE: "Abrir en la ventana activa actual",
  LINK_CLICK_NEW_PANE: "Abrir en un nuevo panel adyacente",
  LINK_CLICK_POPOUT: "Abrir en una ventana emergente",
  LINK_CLICK_NEW_TAB: "Abrir en una nueva pestaña",
  LINK_CLICK_MD_PROPS:
    "Mostrar el diálogo de propiedades de imagen de Markdown (solo relevante si has incrustado un documento Markdown como imagen)",

  //ExportDialog
  // Dialog and tabs
  EXPORTDIALOG_TITLE: "Exportar bosquejo",
  EXPORTDIALOG_TAB_IMAGE: "Imagen",
  EXPORTDIALOG_TAB_PDF: "PDF",
  // Settings persistence
  EXPORTDIALOG_SAVE_SETTINGS:
    "¿Guardar configuración de imagen en doc.properties del archivo?",
  EXPORTDIALOG_SAVE_SETTINGS_SAVE: "Guardar como preajuste(presset)",
  EXPORTDIALOG_SAVE_SETTINGS_ONETIME: "Usar una sola vez",
  // Image settings
  EXPORTDIALOG_IMAGE_SETTINGS: "Imagen",
  EXPORTDIALOG_IMAGE_DESC:
    "PNG admite transparencia. Los archivos externos pueden incluir datos de la escena de Excalidraw.",
  EXPORTDIALOG_PADDING: "Relleno",
  EXPORTDIALOG_SCALE: "Escala",
  EXPORTDIALOG_CURRENT_PADDING: "Relleno Actual:",
  EXPORTDIALOG_SIZE_DESC: "La escala afecta el tamaño de salida",
  EXPORTDIALOG_SCALE_VALUE: "Escala:",
  EXPORTDIALOG_IMAGE_SIZE: "Tamaño:",
  // Theme and background
  EXPORTDIALOG_EXPORT_THEME: "Tema",
  EXPORTDIALOG_THEME_LIGHT: "Claro",
  EXPORTDIALOG_THEME_DARK: "Oscuro",
  EXPORTDIALOG_BACKGROUND: "Fondo",
  EXPORTDIALOG_BACKGROUND_TRANSPARENT: "Transparente",
  EXPORTDIALOG_BACKGROUND_USE_COLOR: "Usar color de la escena",
  // Selection
  EXPORTDIALOG_SELECTED_ELEMENTS: "Exportar",
  EXPORTDIALOG_SELECTED_ALL: "Toda la escena",
  EXPORTDIALOG_SELECTED_SELECTED: "Solo la selección",
  // Export options
  EXPORTDIALOG_EMBED_SCENE: "¿Incluir datos de la escena?",
  EXPORTDIALOG_EMBED_YES: "Sí",
  EXPORTDIALOG_EMBED_NO: "No",
  // PDF settings
  EXPORTDIALOG_PDF_SETTINGS: "PDF",
  EXPORTDIALOG_PAGE_SIZE: "Tamaño",
  EXPORTDIALOG_PAGE_ORIENTATION: "Orientación",
  EXPORTDIALOG_ORIENTATION_PORTRAIT: "Vertical",
  EXPORTDIALOG_ORIENTATION_LANDSCAPE: "Horizontal",
  EXPORTDIALOG_PDF_FIT_TO_PAGE: "Ajuste de Página",
  EXPORTDIALOG_PDF_FIT_OPTION: "Ajustar a la página",
  EXPORTDIALOG_PDF_FIT_2_OPTION: "Ajustar a un máximo de 2 páginas",
  EXPORTDIALOG_PDF_FIT_4_OPTION: "Ajustar a un máximo de 4 páginas",
  EXPORTDIALOG_PDF_FIT_6_OPTION: "Ajustar a un máximo de 6 páginas",
  EXPORTDIALOG_PDF_FIT_8_OPTION: "Ajustar a un máximo de 8 páginas",
  EXPORTDIALOG_PDF_FIT_12_OPTION: "Ajustar a un máximo de 12 páginas",
  EXPORTDIALOG_PDF_FIT_16_OPTION: "Ajustar a un máximo de 16 páginas",
  EXPORTDIALOG_PDF_SCALE_OPTION:
    "Usar escala de imagen (puede abarcar varias páginas)",
  EXPORTDIALOG_PDF_PAPER_COLOR: "Color de Papel",
  EXPORTDIALOG_PDF_PAPER_WHITE: "Blanco",
  EXPORTDIALOG_PDF_PAPER_SCENE: "Usar color de la escena",
  EXPORTDIALOG_PDF_PAPER_CUSTOM: "Color Personalizado",
  EXPORTDIALOG_PDF_ALIGNMENT: "Posición en la página",
  EXPORTDIALOG_PDF_ALIGN_CENTER: "Centro",
  EXPORTDIALOG_PDF_ALIGN_CENTER_LEFT: "Centro Izquierda",
  EXPORTDIALOG_PDF_ALIGN_CENTER_RIGHT: "Centro Derecha",
  EXPORTDIALOG_PDF_ALIGN_TOP_LEFT: "Arriba Izquierda",
  EXPORTDIALOG_PDF_ALIGN_TOP_CENTER: "Arriba Centro",
  EXPORTDIALOG_PDF_ALIGN_TOP_RIGHT: "Arriba Derecha",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_LEFT: "Abajo Izquierda",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_CENTER: "Abajo Centro",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_RIGHT: "Abajo Derecha",
  EXPORTDIALOG_PDF_MARGIN: "Margen",
  EXPORTDIALOG_PDF_MARGIN_NONE: "Ninguno",
  EXPORTDIALOG_PDF_MARGIN_TINY: "Pequeño",
  EXPORTDIALOG_PDF_MARGIN_NORMAL: "Normal",
  EXPORTDIALOG_SAVE_PDF_SETTINGS: "Guardar configuración de PDF",
  EXPORTDIALOG_SAVE_CONFIRMATION:
    "Configuración de PDF guardada como predeterminada en los ajustes del complemento",
  // Buttons
  EXPORTDIALOG_PNGTOFILE: "Exportar PNG",
  EXPORTDIALOG_PNG_PREPARING: "Preparando la exportación de PNG…",
  EXPORTDIALOG_PNG_LARGE_CONFIRM:
    "¿Exportar un PNG de {width} × {height}? Puede tardar mucho y algunos visores de imágenes podrían no abrir el archivo.",
  EXPORTDIALOG_PNG_FULL_SIZE: "Exportar a tamaño completo",
  EXPORTDIALOG_PNG_ENCODING: "Codificando el PNG…",
  EXPORTDIALOG_SVGTOFILE: "Exportar SVG",
  EXPORTDIALOG_PNGTOVAULT: "PNG a la bóveda",
  EXPORTDIALOG_SVGTOVAULT: "SVG a la bóveda",
  EXPORTDIALOG_EXCALIDRAW: "Excalidraw",
  EXPORTDIALOG_PNGTOCLIPBOARD: "PNG al portapapeles",
  EXPORTDIALOG_SVGTOCLIPBOARD: "SVG al portapapeles",
  EXPORTDIALOG_PDF: "Exportar PDF",

  EXPORTDIALOG_PDF_PROGRESS_NOTICE:
    "Exportando PDF. Si esta imagen es grande, puede tardar un poco.",
  EXPORTDIALOG_PDF_PROGRESS_DONE: "Exportación completa",
  EXPORTDIALOG_PDF_PROGRESS_ERROR:
    "Error al exportar PDF, revisa la consola del desarrollador para más detalles.",

  // Screenshot tab
  EXPORTDIALOG_NOT_AVAILALBE:
    "Lo sentimos, esta función solo está disponible cuando el bosquejo está abierto en el workspace(espacio de trabajo) principal de Obsidian.",
  EXPORTDIALOG_TAB_SCREENSHOT: "Captura de pantalla",
  EXPORTDIALOG_SCREENSHOT_DESC:
    "Las capturas de pantalla incluirán elementos incrustables como páginas de Markdown, YouTube, sitios web, etc. Solo están disponibles en la versión de escritorio, no se pueden exportar automáticamente y solo admiten el formato PNG.",
  SCREENSHOT_DESKTOP_ONLY:
    "La función de captura de pantalla solo está disponible en escritorio.",
  SCREENSHOT_ERROR:
    "Error al capturar la pantalla - consulta el console log(registro de la consola)",

  //exportUtils.ts
  PDF_EXPORT_DESKTOP_ONLY:
    "La exportación a PDF solo está disponible en escritorio.",

  //UniversalInsertFileModal.ts
  UIFM_TITLE: "Insertar archivo desde la bóveda",
  UIFM_SECTION_HEAD: "Seleccionar encabezado de sección",
  UIFM_FRAME_DESC: "Elige la escena completa o un marco con nombre para insertarlo como imagen. Selecciona la opción predeterminada para insertar el dibujo como elemento incrustable.",
  UIFM_ANCHOR: "Anclar al 100% del tamaño original",
  UIFM_ANCHOR_DESC:
    "Esta es una función Pro, úsala solo si entiendes cómo funciona. Si se activa, incluso si cambias el tamaño de la imagen importada en Excalidraw, la próxima vez que abras el dibujo, la imagen volverá al 100% de su tamaño. Esto es útil para incrustar una idea atómica de Excalidraw en otra nota y preservar el tamaño relativo del texto y los íconos.",
  UIFM_BTN_EMBEDDABLE: "como Incrustable",
  UIFM_BTN_PDF: "como Pdf",
  UIFM_BTN_IMAGE: "como Imagen",

  //ReleaseNotes.ts
  RN_WELCOME: "Bienvenido a Excalidraw",
  FIRST_RUN: `
El plugin Excalidraw para Obsidian es mucho más que “solo” una herramienta de dibujo. Gracias a su profunda integración con Obsidian, abre un paradigma completamente nuevo para la Gestión Visual del Conocimiento Personal (PKM).

<div style="text-align:center;margin-top:10px;">
<a href="${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EE}" target="_blank"><img src="${URLs.SKETCH_YOUR_MIND_COM_IMAGES_LOGO_EE_PNG}" style="width:50%;"></a>
</div>

Para ayudarte a comenzar sin sentirte abrumado, te recomiendo mucho tomar el mini curso gratuito **[Excalidraw Essentials](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EE})**. Va directo al grano y te enseña los fundamentos de forma rápida y estructurada.

¡Tampoco tienes que resolverlo todo por tu cuenta! Únete a la **[Comunidad Sketch Your Mind](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM})** para conectar con otros pensadores visuales, compartir tus flujos de trabajo y construir juntos un sistema PKM sin fricción.

Si quieres ver lo que ya es posible hoy, aquí tienes una presentación de las funciones principales. Para mantenerte al día con las últimas novedades y explorar el PKM visual, suscríbete a mi canal de YouTube: [Visual PKM](${URLs.WWW_YOUTUBE_COM_VISUALPKM}).

¡Gracias y disfrútalo!

<div class="excalidraw-videoWrapper">
<a href="${URLs.WWW_YOUTUBE_COM_WATCH}" target="_blank"><img src="${URLs.I_YTIMG_COM_VI_P_Q6AVJGOWI_MAXRESDEFAULT_JPG}" style="width:100%;"></a>
</div>`,

  //CustomEmbeddable.tsx
  NOTICE_PDF_THEME:
    "Sobreescritura de Tema de PDF .\n" +
    "Controla esto a través de la propiedad de documento 'excalidraw-embeddable-theme' de este archivo (anula la configuración del complemento).\n\n" +
    "Valores: dark, light, auto=Excalidraw, default=Obsidian.",

  //EmbeddableActionsMenu.tsx
  BOOKMARK_PAGE: "Guardar posición actual en el documento",
  CAPTURE_PAGE: "Capturar la página actual como imagen",

  //VersionMismatch.ts
  //ADVERTENCIA: No cambie las cadenas {VAL_RECORDED} y {VAL_ACTUAL}, ¡son reemplazadas por los valores de versión reales en tiempo de ejecución!
  VERSION_MISMATCH_NOTICE: `La versión registrada por Obsidian es <b>{VAL_RECORDED}</b>, pero el código de Excalidraw instalado es <b>{VAL_ACTUAL}</b>.`,

  VERSION_MISMATCH_HEADING: "Desajuste de versión de Excalidraw",
  VERSION_MISMATCH_CAUSE:
    "Esto suele ocurrir después de una sincronización parcial (ej. Obsidian Sync Standard) donde archivos grandes (main.js > 5MB) no se sincronizaron, por lo que solo se actualizó <code>manifest.json</code> .",
  VERSION_MISMATCH_OPTIONS:
    "Opciones:<br><b>1.</b> Vuelva a descargar el complemento (recomendado).<br><b>2.</b> Ignorar por ahora.",
  VERSION_MISMATCH_NOTE:
    "Nota: Actualizar la información de la versión manualmente puede afectar a las herramientas que leen manifest.json directamente (ej. Plugin Update Tracker, BRAT) hasta una reinstalación completa.",
  VERSION_MISMATCH_DISABLE_NAME: "Desactivar futuras advertencias de desajuste",
  VERSION_MISMATCH_DISABLE_DESC:
    "Puede volver a habilitar esto en: Opciones → Excalidraw → Básico → Advertir sobre actualizaciones de complementos incompletos.",
  VERSION_MISMATCH_REDOWNLOAD: "Volver a descargar complemento",
  VERSION_MISMATCH_IGNORE: "Ignorar",

  //Taskbone.ts
  OCR_ABORT_NO_ELEMENTS:
    "Cancelando el OCR porque no hay elementos de imagen o dibujo a mano alzada en el lienzo.",
  OCR_ALREADY_PROCESSED:
    "El dibujo ya ha sido procesado, encontrará el resultado en el frontmatter en modo de vista Markdown. Si ejecutó el comando desde el panel de Obsidian en Excalidraw, puede hacer ctrl(cmd)+clic en el comando para forzar el reescaneo.",

  //ObserverManager.ts
  ERROR_ADDING_OBSERVER_MANAGER: "Error al añadir ObserverManager",

  //PublishOutOfDateFiles.ts
  POODF_TITLE: "Archivos SVG desactualizados",
  POODF_CHECK_RECURSIVE: "Comprobar de forma recursiva",
  POODF_OPEN_SELECTED: "Abrir seleccionados",

  //ImageCache.ts
  IMAGE_CACHE_INITIALIZED:
    "La caché de imágenes de Excalidraw se ha inicializado - ahora puede volver a intentar abrir su dibujo dañado.",

  //carveout.ts
  NEW_DRAWING_TIMEOUT:
    "Archivo no encontrado. El nuevo dibujo de Excalidraw está tardando demasiado en crearse. Inténtelo de nuevo.",
  SCRIPT_INSTALLED_NOTICE: "Instalado",
  SCRIPT_INSTALL_ERROR_NOTICE: "Error al instalar el script",
  SCRIPT_STORE_TITLE: "Scripts de la comunidad",
  SCRIPT_STORE_LOADING: "Cargando scripts de la comunidad...",
  SCRIPT_STORE_MASTERY_TITLE: "Excalidraw Mastery",
  SCRIPT_STORE_MASTERY_DESC: "Domina Excalidraw y Visual PKM",
  SCRIPT_STORE_COFFEE_TITLE: "Invítame a un café",
  SCRIPT_STORE_COFFEE_DESC: "Apoya el desarrollo continuo de Excalidraw",
  SCRIPT_STORE_SCRIPTING_BANNER_ALT: "Automatiza cualquier cosa con scripts de Excalidraw",
  SCRIPT_STORE_SCRIPTING_BANNER_CAPTION: "Crea tus propios scripts de Excalidraw. Haz clic aquí para saber más.",
  SCRIPT_STORE_UPDATES_TITLE: "Actualizaciones disponibles",
  SCRIPT_STORE_UPDATES_DESC: "Actualiza los scripts instalados sin buscarlos por todo el catálogo.",
  SCRIPT_STORE_UPDATE_ALL: "Actualizar todo",
  SCRIPT_STORE_UPDATING: "Actualizando...",
  SCRIPT_STORE_UPDATE_ALL_DONE: "Todos los scripts de la comunidad están actualizados.",
  SCRIPT_STORE_UPDATE_ALL_PARTIAL: "No se pudieron actualizar algunos scripts. Fallidos:",
  SCRIPT_STORE_BROWSE_TITLE: "Explorar scripts",
  SCRIPT_STORE_BROWSE_DESC: "Busca por nombre, autor, descripción o categoría.",
  SCRIPT_STORE_SEARCH_PLACEHOLDER: "Buscar scripts de la comunidad",
  SCRIPT_STORE_CATEGORY_LABEL: "Categoría del script",
  SCRIPT_STORE_ALL_CATEGORIES: "Todas las categorías",
  SCRIPT_STORE_ALL_SCRIPTS: "Todos",
  SCRIPT_STORE_INSTALLED_SCRIPTS: "Instalados",
  SCRIPT_STORE_RESULTS: "scripts",
  SCRIPT_STORE_NO_RESULTS: "No se encontraron scripts",
  SCRIPT_STORE_NO_RESULTS_DESC: "Prueba otra búsqueda o categoría.",
  SCRIPT_STORE_DETAILS: "Detalles del script",
  SCRIPT_STORE_FEATURED: "Destacado",
  SCRIPT_STORE_BY: "Por",
  SCRIPT_STORE_UPDATE_BADGE: "Actualizar",
  SCRIPT_STORE_INSTALLED_BADGE: "Instalado",
  SCRIPT_STORE_CHECK_FAILED: "Falló la comprobación",
  SCRIPT_STORE_INSTALL: "Instalar",
  SCRIPT_STORE_UPDATE: "Actualizar",
  SCRIPT_STORE_REINSTALL: "Reinstalar",
  SCRIPT_STORE_BACK: "Volver a scripts",
  SCRIPT_STORE_VIEW_SOURCE: "Ver código fuente",
  SCRIPT_STORE_LOCAL_TITLE: "Script instalado",
  SCRIPT_STORE_MULTIPLE_COPIES:
    "Se encontraron varias copias administradas. Las comprobaciones de actualización usan la primera copia. Puedes abrir, mover o desinstalar cada copia por separado.",
  SCRIPT_STORE_PRIMARY_COPY: "Usada para comprobar actualizaciones",
  SCRIPT_STORE_ADDITIONAL_COPY: "Copia adicional",
  SCRIPT_STORE_LOCAL_FILE: "Archivo local",
  SCRIPT_STORE_OPEN_LOCAL: "Abrir archivo local",
  SCRIPT_STORE_OPEN_LOCAL_FAILED: "No se pudo abrir el archivo local del script.",
  SCRIPT_STORE_JS_OPEN_NOTE:
    "Obsidian no permite editar archivos JavaScript de forma predeterminada. Si ningún plugin proporciona un editor .js, el archivo puede abrirse en una aplicación externa.",
  SCRIPT_STORE_UNINSTALL: "Desinstalar",
  SCRIPT_STORE_UNINSTALLED: "Desinstalado",
  SCRIPT_STORE_UNINSTALL_FAILED: "No se pudo desinstalar",
  SCRIPT_STORE_GROUP_LABEL: "Grupo de scripts",
  SCRIPT_STORE_GROUP_ROOT: "Sin grupo (Downloaded)",
  SCRIPT_STORE_NEW_GROUP_PLACEHOLDER: "Nombre del nuevo grupo",
  SCRIPT_STORE_MOVE_TO_GROUP: "Mover",
  SCRIPT_STORE_MOVED_TO_GROUP: "Script movido",
  SCRIPT_STORE_MOVE_FAILED: "No se pudo mover el script",
};
