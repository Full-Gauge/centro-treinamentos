import { getPaymentQuote } from "./payment-pricing.js";

// ─── Traduções ───────────────────────────────────────────────────────────────
const i18n = {
  pt: {
    brandEyebrow: "CENTRO DE TREINAMENTOS FULL GAUGE CONTROLS",
    brandTitle: "Qualificação Técnica Presencial",
    brandCopy:
      "Desenvolvida para técnicos, instaladores e profissionais com experiência na área de HVACR, nossa Qualificação Técnica Presencial oferece uma semana de imersão em aplicações práticas, produtos Full Gauge Controls e no software Sitrad.",
    brandCopy2:
      "O treinamento acontece de segunda a sexta-feira, das 8h30 às 17h30, em nosso Centro de Treinamentos, em Canoas/RS, e é dividido em três módulos independentes. Você pode participar da semana completa ou escolher apenas os módulos de seu interesse. Descrição completa do curso no PDF da etapa 04.",
    brandDetailsShow: "Ver detalhes do treinamento",
    brandDetailsHide: "Ocultar detalhes",
    stepLabel: "Etapa",
    stepCounter: "Etapa {current} de {total}",
    brandTitleCopy: 
      "Durante o treinamento você aprenderá sobre:",
    featureOne: "Software Sitrad (básico ao avançado)",
    featureTwo: "Controladores e soluções Full Gauge Controls",
    featureThree: "Linha VX e válvulas de expansão eletrônica",
    featureFour: "Instrumentos para refrigeração comercial e industrial",
    featureFive: "Aplicações práticas e configuração de equipamentos",
    overallProgressLabel: "Progresso geral",
    selectedRegistrationType: "Tipo de cadastro",
    clearForm: "Limpar cadastro",
    themeToggle: "Tema",
    previous: "Voltar",
    next: "Avançar",
    submit: "Enviar cadastro",
    goToIpag: "Avançar",
    requiredLegend: "Campos com * são obrigatórios.",
    confirmTitle: "Confirmação",
    confirmCancel: "Cancelar",
    confirmConfirm: "Confirmar",
    submitSuccess: {
      title: "Cadastro enviado com sucesso!",
      message: "Agradecemos o seu interesse! Em breve entraremos em contato com mais informações sobre a sua inscrição.\n\nAtenção: A sua inscrição só será registrada mediante a confirmação. Um link foi enviado para o seu e-mail. Caso não tenha recebido, contate o suporte.",
      icon: '<svg viewBox="0 0 24 24"><path d="M5 12.5 9.2 16.7 19 7"></path></svg>' // Ícone de checkmark
    },
    companyPaymentSuccess: {
      title: "Pagamento confirmado!",
      message: "O pagamento foi confirmado. A confirmação da inscrição será enviada por e-mail."
    },
    paymentReady: {
      title: "Pagamento necessário",
      message: "Confira o valor e clique em Pagar agora. O cadastro será enviado somente após a confirmação do pagamento.",
      icon: '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18"></path></svg>'
    },
    paymentReserved: {
      title: "Inscrição reservada",
      message: "Seu cadastro foi recebido e sua vaga está reservada. Estamos aguardando a confirmação do pagamento.",
      icon: '<svg viewBox="0 0 24 24"><path d="M12 8v4l2.5 2.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"></path></svg>'
    },
    paymentAwaiting: {
      title: "Aguardando pagamento",
      message: "Seu link de pagamento foi gerado com sucesso e sua pré-reserva foi registrada.\nVocê pode realizar o pagamento dentro do prazo de 3 dias, ou clique no botão abaixo para pagar agora:",
      icon: '<svg viewBox="0 0 24 24"><path d="M12 8v4l2.5 2.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"></path></svg>'
    },
    paymentWaiting: "Aguardando a confirmação do pagamento pelo iPag...",
    submitError: "Erro ao enviar. Tente novamente.",
    validatingRegistration: "Validando cadastro...",
    validatingName: "Validando nome...",
    validatingToken: "Validando token...",
    requiredFields: "Preencha os campos obrigatórios.",
    sending: "Enviando...",
    startNewRegistration: "Iniciar Novo Cadastro",
    duplicateCpfModuleError: "Já existe uma inscrição para esse CPF e módulo escolhido",
    genericError: "Erro",
    nameValidationFailed: "Não foi possível validar o nome.",
    validateNameError: "Erro ao validar o nome: {message}",
    invalidEmail: "Informe um e-mail válido.",
    invalidCpf: "Informe um CPF válido.",
    invalidCnpj: "Informe um CNPJ válido.",
    cpfCnpjSearching: "Consultando cadastro...",
    cpfCnpjFound: "Cadastro encontrado e preenchido automaticamente.",
    invalidPhone: "Informe um telefone válido.",
    invalidCep: "Informe um CEP válido.",
    cepSearching: "Consultando o CEP...",
    cepFound: "Consulta realizada.",
    cepNotFound: "CEP não encontrado. Preencha o endereço manualmente.",
    cepUnavailable: "Não foi possível consultar o CEP. Preencha o endereço manualmente.",
    availableSlots: "{count} vagas disponíveis",
    noAvailableSlots: "0 vagas disponíveis",
    availabilityUnknown: "Disponibilidade sob consulta",
    waitingListPrompt: "Esta turma está sem vagas. Deseja entrar na lista de espera?",
    waitingListSelected: "Você será incluído na lista de espera e não precisará realizar pagamento.",
    waitingListPjNotice: "Para Pessoa Jurídica, será aberta apenas 1 vaga na lista de espera.",
    waitingListRequired: "Escolha a lista de espera para continuar com uma turma sem vagas.",
    noAvailableClasses: "Nenhuma turma com vagas disponíveis.",
    turmasLoadError: "Não foi possível carregar as turmas.",
    retryLoadTurmas: "Tentar novamente",
    waitingListSuccess: {
      title: "Solicitação enviada com sucesso!",
      message: "Recebemos seu pedido para entrar na lista de espera. Nossa equipe entrará em contato quando houver disponibilidade.",
      icon: '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4zM7 10h10M7 14h6"></path></svg>'
    },
    noItemsAvailable: "Nenhum item disponível",
    clearFormConfirm: "Tem certeza que deseja limpar todos os dados do cadastro?",
    loading: "Carregando...",
    invalidToken: "Token inválido.",
    emailBounce: "Este domínio de e-mail não é permitido.",
    selectOption:"Selecione uma opção",
    duplicateCpfError: "CPF já cadastrado em outro(a) usuário/inscrição",
    termsLockedMessage: "Primeiro baixe e leia os termos para prosseguir.",
    termsDownloaded: "PDF baixado com sucesso.",
    modulesInfo: "O curso completo é composto por {count} módulos. Você pode se inscrever em todos eles na mesma turma ou em turmas diferentes, desde que não repita um módulo.",
    termsLinkMobileLabel: "Baixar Termos de Uso",
    cancellationLinkMobileLabel: "Baixar Política de Cancelamento",
    partnerClassLocked: "Turma vinculada ao token informado.",
    payNow: "Pagar agora",
    generatingPayment: "Gerando pedido...",
    paymentError: "Não foi possível gerar o link de pagamento. Tente novamente.",
    humanVerificationRequired: "Confirme que você é humano para continuar.",
    paymentPending: "Clique no botão abaixo para abrir o pagamento. O cadastro será enviado após a confirmação.",
    courseAmount: "Valor do curso",
    paymentSummary: "Resumo da inscrição",
    selectedClass: "Turma",
    requestedSlots: "Vagas desejadas",
    amountPerSlot: "Valor por vaga",
    totalAmount: "Total a pagar",
    paymentSecurity: "Pagamento seguro processado pelo iPag",
    legalEntityTokenNotice: "Os tokens dos participantes serão liberados após a confirmação do pagamento.",
    countrySearchPlaceholder: "Digite para buscar um país...",
    countrySearchLabel: "Buscar país",
    countryNoResults: "Nenhum país encontrado",
  },
  en: {
    brandEyebrow: "FULL GAUGE CONTROLS TRAINING CENTER",
    brandTitle: "On-site Technical Qualification",
    brandCopy:
      "Designed for technicians, installers, and professionals with experience in the HVACR field, our On-Site Technical Qualification offers a week of immersion in practical applications, Full Gauge Controls products, and Sitrad software.",
    brandCopy2:
      "The training takes place Monday through Friday, from 8:30 AM to 5:30 PM, at our Training Center in Canoas/RS, and is divided into three independent modules. You can participate in the entire week or choose only the modules that interest you. Full course description in the Stage 04 PDF.",
    brandDetailsShow: "View training details",
    brandDetailsHide: "Hide details",
    stepLabel: "Step",
    stepCounter: "Step {current} of {total}",
    brandTitleCopy:
      "During the training you will learn about:",
    featureOne: "Sitrad software (basic to advanced)",
    featureTwo: "Full Gauge Controls controllers and solutions",
    featureThree: "VX line and electronic expansion valves",
    featureFour: "Commercial and industrial refrigeration instruments",
    featureFive: "Practical applications and equipment configuration",
    overallProgressLabel: "Overall Progress",
    selectedRegistrationType: "Registration type",
    clearForm: "Clear form",
    themeToggle: "Theme",
    previous: "Back",
    next: "Next",
    submit: "Submit registration",
    goToIpag: "Next",
    requiredLegend: "Fields marked with * are required.",
    confirmTitle: "Confirmation",
    confirmCancel: "Cancel",
    confirmConfirm: "Confirm",
    submitSuccess: {
      title: "Registration submitted successfully!",
      message: "Thank you for your interest! We will contact you shortly with more information about your enrollment.\n\nAttention: Your enrollment will only be registered after confirmation. A link has been sent to your email. If you did not receive it, please contact support.",
      icon: '<svg viewBox="0 0 24 24"><path d="M5 12.5 9.2 16.7 19 7"></path></svg>'
    },
    companyPaymentSuccess: {
      title: "Payment confirmed!",
      message: "Payment has been confirmed. Enrollment confirmation will be sent by email."
    },
    paymentReady: {
      title: "Payment required",
      message: "Check the amount and click Pay now. The registration will be sent only after payment confirmation.",
      icon: '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18"></path></svg>'
    },
    paymentReserved: {
      title: "Enrollment reserved",
      message: "Your registration was received and your seat is reserved. We are waiting for payment confirmation.",
      icon: '<svg viewBox="0 0 24 24"><path d="M12 8v4l2.5 2.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"></path></svg>'
    },
    paymentAwaiting: {
      title: "Waiting for payment",
      message: "Your payment link was generated successfully and your pre-reservation has been registered.\nYou can complete the payment within 3 days, or click the button below to pay now:",
      icon: '<svg viewBox="0 0 24 24"><path d="M12 8v4l2.5 2.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"></path></svg>'
    },
    paymentWaiting: "Waiting for payment confirmation from iPag...",
    submitError: "Error sending. Please try again.",
    validatingRegistration: "Validating registration...",
    validatingName: "Validating name...",
    validatingToken: "Validating token...",
    requiredFields: "Please fill in the required fields.",
    sending: "Sending...",
    startNewRegistration: "Start New Registration",
    duplicateCpfModuleError: "There is already a registration for this CPF and selected module",
    genericError: "Error",
    nameValidationFailed: "Name validation failed.",
    validateNameError: "Error validating name: {message}",
    invalidEmail: "Enter a valid e-mail address.",
    invalidCpf: "Enter a valid CPF.",
    invalidCnpj: "Enter a valid CNPJ.",
    cpfCnpjSearching: "Checking registration...",
    cpfCnpjFound: "Registration found and auto-filled.",
    invalidPhone: "Enter a valid phone number.",
    invalidCep: "Enter a valid ZIP code.",
    cepSearching: "Consulting ZIP code...",
    cepFound: "Address filled by ViaCEP. Please check the details.",
    cepNotFound: "ZIP code not found. Fill in the address manually.",
    cepUnavailable: "Could not consult the ZIP code. Fill in the address manually.",
    availableSlots: "{count} available seats",
    noAvailableSlots: "0 seats available",
    availabilityUnknown: "Availability on request",
    waitingListPrompt: "This class has no available seats. Would you like to join the waiting list?",
    waitingListSelected: "You will be added to the waiting list and will not need to make a payment.",
    waitingListPjNotice: "For Legal Entities, only 1 seat will be opened on the waiting list.",
    waitingListRequired: "Choose the waiting list option to continue with a class that has no available seats.",
    noAvailableClasses: "No class with available seats.",
    turmasLoadError: "Could not load classes.",
    retryLoadTurmas: "Try again",
    waitingListSuccess: {
      title: "Request sent successfully!",
      message: "We received your waiting list request. Our team will contact you when a seat becomes available.",
      icon: '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4zM7 10h10M7 14h6"></path></svg>'
    },
    noItemsAvailable: "No items available",
    clearFormConfirm: "Are you sure you want to clear all registration data?",
    loading: "Loading...",
    invalidToken: "Invalid token.",
    emailBounce: "This email domain is not allowed.",
    selectOption:"Select an option",
    duplicateCpfError: "CPF already registered for another user/enrollment",
    termsLockedMessage: "First download and read the terms to continue.",
    termsDownloaded: "PDF downloaded successfully.",
    modulesInfo: "The full course is made up of {count} modules. You can enroll in all of them in the same class or across different classes, as long as you do not repeat a module.",
    termsLinkMobileLabel: "Download Terms of Use",
    cancellationLinkMobileLabel: "Download Cancellation Policy",
    partnerClassLocked: "Class linked to the provided token.",
    payNow: "Pay now",
    generatingPayment: "Generating order...",
    paymentError: "Could not generate the payment link. Please try again.",
    humanVerificationRequired: "Please confirm that you are human to continue.",
    paymentPending: "Click the button below to open the payment. The registration will be sent after confirmation.",
    courseAmount: "Course amount",
    paymentSummary: "Registration summary",
    selectedClass: "Class",
    requestedSlots: "Requested seats",
    amountPerSlot: "Amount per seat",
    totalAmount: "Total to pay",
    paymentSecurity: "Secure payment processed by iPag",
    legalEntityTokenNotice: "Participant tokens will be released after payment confirmation.",
    countrySearchPlaceholder: "Type to search a country...",
    countrySearchLabel: "Search country",
    countryNoResults: "No country found",
  },
  es: {
    brandEyebrow: "CENTRO DE CAPACITACIÓN FULL GAUGE CONTROLS",
    brandTitle: "Calificación Técnica Presencial",
    brandCopy:
      "Desarrollada para técnicos, instaladores y profesionales con experiencia en el área de HVACR, nuestra Calificación Técnica Presencial ofrece una semana de inmersión en aplicaciones prácticas, productos Full Gauge Controls y el software Sitrad.",
    brandCopy2:
      "La capacitación se realiza de lunes a viernes, de 8:30 a 17:30, en nuestro Centro de Capacitación en Canoas/RS, y está dividida en tres módulos independientes. Puede participar de la semana completa o elegir únicamente los módulos de su interés. Descripción completa del curso en el PDF de la Etapa 04.",
    brandDetailsShow: "Ver detalles de la capacitación",
    brandDetailsHide: "Ocultar detalles",
    stepLabel: "Etapa",
    stepCounter: "Etapa {current} de {total}",
    brandTitleCopy:
      "Durante la capacitación aprenderás sobre:",
    featureOne: "Software Sitrad (de básico a avanzado)",
    featureTwo: "Controladores y soluciones Full Gauge Controls",
    featureThree: "Línea VX y válvulas de expansión electrónica",
    featureFour: "Instrumentos para refrigeración comercial e industrial",
    featureFive: "Aplicaciones prácticas y configuración de equipos",
    overallProgressLabel: "Progreso general",
    selectedRegistrationType: "Tipo de registro",
    clearForm: "Limpiar registro",
    themeToggle: "Tema",
    previous: "Volver",
    next: "Avanzar",
    submit: "Enviar registro",
    goToIpag: "Avanzar",
    requiredLegend: "Los campos con * son obligatorios.",
    confirmTitle: "Confirmación",
    confirmCancel: "Cancelar",
    confirmConfirm: "Confirmar",
    submitSuccess: {
      title: "¡Registro enviado con éxito!",
      message: "¡Gracias por tu interés! Nos pondremos en contacto contigo en breve con más información sobre tu inscripción.\n\nAtención: Tu inscripción solo se registrará tras la confirmación. Se ha enviado un enlace a tu correo electrónico. Si no lo has recibido, contacta con soporte.",
      icon: '<svg viewBox="0 0 24 24"><path d="M5 12.5 9.2 16.7 19 7"></path></svg>'
    },
    companyPaymentSuccess: {
      title: "¡Pago confirmado!",
      message: "El pago ha sido confirmado. La confirmación de la inscripción se enviará por correo electrónico."
    },
    paymentReady: {
      title: "Pago necesario",
      message: "Confirma el valor y haz clic en Pagar ahora. El registro se enviará solo después de confirmar el pago.",
      icon: '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18"></path></svg>'
    },
    paymentReserved: {
      title: "Inscripción reservada",
      message: "Recibimos tu registro y tu cupo está reservado. Estamos esperando la confirmación del pago.",
      icon: '<svg viewBox="0 0 24 24"><path d="M12 8v4l2.5 2.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"></path></svg>'
    },
    paymentAwaiting: {
      title: "Esperando el pago",
      message: "Tu enlace de pago se generó con éxito y tu prerreserva fue registrada.\nPuedes realizar el pago dentro del plazo de 3 días, o haz clic en el botón de abajo para pagar ahora:",
      icon: '<svg viewBox="0 0 24 24"><path d="M12 8v4l2.5 2.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"></path></svg>'
    },
    paymentWaiting: "Esperando la confirmación del pago por iPag...",
    submitError: "Error al enviar. Inténtalo de nuevo.",
    validatingRegistration: "Validando registro...",
    validatingName: "Validando nombre...",
    validatingToken: "Validando token...",
    requiredFields: "Por favor, completa los campos obligatorios.",
    sending: "Enviando...",
    startNewRegistration: "Iniciar Nuevo Registro",
    duplicateCpfModuleError: "Ya existe una inscripción para este CPF y módulo elegido",
    genericError: "Error",
    nameValidationFailed: "No se pudo validar el nombre.",
    validateNameError: "Error al validar el nombre: {message}",
    invalidEmail: "Ingrese un correo electrónico válido.",
    invalidCpf: "Ingrese un CPF válido.",
    invalidCnpj: "Ingrese un CNPJ válido.",
    cpfCnpjSearching: "Consultando registro...",
    cpfCnpjFound: "Registro encontrado y completado automáticamente.",
    invalidPhone: "Ingrese un teléfono válido.",
    invalidCep: "Ingrese un código postal válido.",
    cepSearching: "Consultando el código postal...",
    cepFound: "Dirección completada por ViaCEP. Revise los datos.",
    cepNotFound: "Código postal no encontrado. Complete la dirección manualmente.",
    cepUnavailable: "No fue posible consultar el código postal. Complete la dirección manualmente.",
    availableSlots: "{count} cupos disponibles",
    noAvailableSlots: "0 cupos disponibles",
    availabilityUnknown: "Disponibilidad bajo consulta",
    waitingListPrompt: "Esta clase no tiene cupos disponibles. ¿Desea entrar en la lista de espera?",
    waitingListSelected: "Será incluido en la lista de espera y no necesitará realizar el pago.",
    waitingListPjNotice: "Para Empresa, se abrirá solo 1 cupo en la lista de espera.",
    waitingListRequired: "Seleccione la lista de espera para continuar con una clase sin cupos.",
    noAvailableClasses: "No hay clases con cupos disponibles.",
    turmasLoadError: "No fue posible cargar las clases.",
    retryLoadTurmas: "Intentar de nuevo",
    waitingListSuccess: {
      title: "¡Solicitud enviada con éxito!",
      message: "Recibimos su solicitud para la lista de espera. Nuestro equipo se pondrá en contacto cuando haya disponibilidad.",
      icon: '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4zM7 10h10M7 14h6"></path></svg>'
    },
    noItemsAvailable: "No hay elementos disponibles",
    clearFormConfirm: "¿Estás seguro de que deseas borrar todos los datos del registro?",
    loading: "Cargando...",
    invalidToken: "Token inválido.",
    emailBounce: "Este dominio de correo no está permitido.",
    selectOption:"Seleccione una opción",
    duplicateCpfError: "CPF ya registrado en otro(a) usuario/inscripción",
    termsLockedMessage: "Primero descarga y lee los términos para continuar.",
    termsDownloaded: "PDF descargado con éxito.",
    modulesInfo: "El curso completo está compuesto por {count} módulos. Puedes inscribirte en todos ellos en la misma clase o en clases diferentes, siempre que no repitas un módulo.",
    termsLinkMobileLabel: "Descargar Términos de Uso",
    cancellationLinkMobileLabel: "Descargar Política de Cancelación",
    partnerClassLocked: "Clase vinculada al token informado.",
    payNow: "Pagar ahora",
    generatingPayment: "Generando pedido...",
    paymentError: "No se pudo generar el enlace de pago. Inténtelo de nuevo.",
    humanVerificationRequired: "Confirma que eres una persona para continuar.",
    paymentPending: "Haz clic en el botón para abrir el pago. El registro se enviará después de la confirmación.",
    courseAmount: "Valor del curso",
    paymentSummary: "Resumen de la inscripción",
    selectedClass: "Clase",
    requestedSlots: "Cupos deseados",
    amountPerSlot: "Valor por cupo",
    totalAmount: "Total a pagar",
    paymentSecurity: "Pago seguro procesado por iPag",
    legalEntityTokenNotice: "Los tokens de los participantes se liberarán después de confirmar el pago.",
    countrySearchPlaceholder: "Escriba para buscar un país...",
    countrySearchLabel: "Buscar país",
    countryNoResults: "Ningún país encontrado",
  },
};

// ─── Definição das Etapas ─────────────────────────────────────────────────────
// Lista de domínios que costumam causar bounce ou são temporários
const DISPOSABLE_DOMAINS = [
  "mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com", "throwawaymail.com"
];

const DEFAULT_EMPRESA_OPTIONS = [
  { value: "PAR-0002", label: "Brahex" },
  { value: "PAR-0003", label: "Bitzer" },
  { value: "PAR-0004", label: "Chemours" },
  { value: "PAR-0005", label: "DUFRIO" },
  { value: "PAR-0006", label: "Refrimate - Nacional Frio" },
  { value: "PAR-0001", label: "Armacell Isolamento" },
  { value: "PAR-0007", label: "FRIGELAR" },
  { value: "PAR-0008", label: "SOMA" }
];

const BRAZIL_STATE_OPTIONS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG",
  "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"
];

const ISO_COUNTRY_CODES = [
  "AF", "ZA", "AL", "DE", "AD", "AO", "AI", "AQ", "AG", "SA", "DZ", "AR", "AM", "AW", "AU", "AT",
  "AZ", "BS", "BH", "BD", "BB", "BE", "BZ", "BJ", "BM", "BY", "BO", "BA", "BW", "BR", "BN", "BG",
  "BF", "BI", "BT", "CV", "CM", "KH", "CA", "QA", "KZ", "TD", "CL", "CN", "CY", "SG", "CO", "KM",
  "CG", "CD", "KP", "KR", "CI", "CR", "HR", "CU", "CW", "DK", "DJ", "DM", "EG", "SV", "AE", "EC",
  "ER", "SK", "SI", "ES", "US", "EE", "SZ", "ET", "FJ", "PH", "FI", "FR", "GA", "GM", "GH", "GE",
  "GS", "GI", "GD", "GR", "GL", "GP", "GU", "GT", "GG", "GY", "GF", "GN", "GQ", "GW", "HT", "HN",
  "HK", "HU", "YE", "BV", "CX", "IM", "NF", "AX", "KY", "CC", "CK", "FO", "FK", "MP", "MH", "UM",
  "PN", "SB", "TC", "VG", "VI", "IN", "ID", "IR", "IQ", "IE", "IS", "IL", "IT", "JM", "JP", "JE",
  "JO", "KI", "KW", "LA", "LS", "LV", "LB", "LR", "LY", "LI", "LT", "LU", "MO", "MK", "MG", "MY",
  "MW", "MV", "ML", "MT", "MA", "MQ", "MU", "MR", "YT", "MX", "MM", "FM", "MZ", "MD", "MC", "MN",
  "ME", "MS", "NA", "NR", "NP", "NI", "NE", "NG", "NU", "NO", "NC", "NZ", "OM", "NL", "BQ", "PW",
  "PS", "PA", "PG", "PK", "PY", "PE", "PF", "PL", "PR", "PT", "KE", "KG", "GB", "CF", "DO", "CZ",
  "RE", "RO", "RW", "RU", "EH", "WS", "AS", "SM", "SH", "LC", "BL", "KN", "MF", "PM", "ST", "VC",
  "SN", "SL", "RS", "SC", "SY", "SO", "LK", "SD", "SS", "SE", "CH", "SR", "SJ", "TH", "TW", "TJ",
  "TZ", "IO", "TF", "TL", "TG", "TK", "TO", "TT", "TN", "TM", "TR", "TV", "UA", "UG", "UY", "UZ",
  "VU", "VA", "VE", "VN", "WF", "ZM", "ZW"
];

function buildCountryDisplayNames(locale) {
  try {
    return typeof Intl !== "undefined" && Intl.DisplayNames
      ? new Intl.DisplayNames([locale], { type: "region" })
      : null;
  } catch {
    return null;
  }
}

const COUNTRY_DISPLAY_NAMES = {
  pt: buildCountryDisplayNames("pt"),
  en: buildCountryDisplayNames("en"),
  es: buildCountryDisplayNames("es")
};

const COUNTRY_OPTIONS = ISO_COUNTRY_CODES.map((code) => ({
  value: code,
  label: {
    pt: COUNTRY_DISPLAY_NAMES.pt?.of(code) || code,
    en: COUNTRY_DISPLAY_NAMES.en?.of(code) || code,
    es: COUNTRY_DISPLAY_NAMES.es?.of(code) || code
  }
}));

function getCountryLabel(code, lang = currentLang) {
  const match = COUNTRY_OPTIONS.find((item) => item.value === code);
  if (!match) return code || "";
  return match.label[lang] || match.label.pt || match.value;
}

function getSortedCountryOptions(lang = currentLang) {
  return [...COUNTRY_OPTIONS].sort((a, b) =>
    (a.label[lang] || a.label.pt).localeCompare(b.label[lang] || b.label.pt, lang)
  );
}

const COUNTRY_DDI_MAP = {
  AF: "+93", ZA: "+27", AL: "+355", DE: "+49", AD: "+376", AO: "+244", AI: "+1", AG: "+1",
  SA: "+966", DZ: "+213", AR: "+54", AM: "+374", AW: "+297", AU: "+61", AT: "+43", AZ: "+994",
  BS: "+1", BH: "+973", BD: "+880", BB: "+1", BE: "+32", BZ: "+501", BJ: "+229", BM: "+1",
  BY: "+375", BO: "+591", BA: "+387", BW: "+267", BR: "+55", BN: "+673", BG: "+359", BF: "+226",
  BI: "+257", BT: "+975", CV: "+238", CM: "+237", KH: "+855", CA: "+1", QA: "+974", KZ: "+7",
  TD: "+235", CL: "+56", CN: "+86", CY: "+357", SG: "+65", CO: "+57", KM: "+269", CG: "+242",
  CD: "+243", KP: "+850", KR: "+82", CI: "+225", CR: "+506", HR: "+385", CU: "+53", CW: "+599",
  DK: "+45", DJ: "+253", DM: "+1", EG: "+20", SV: "+503", AE: "+971", EC: "+593", ER: "+291",
  SK: "+421", SI: "+386", ES: "+34", US: "+1", EE: "+372", SZ: "+268", ET: "+251", FJ: "+679",
  PH: "+63", FI: "+358", FR: "+33", GA: "+241", GM: "+220", GH: "+233", GE: "+995", GI: "+350",
  GD: "+1", GR: "+30", GL: "+299", GP: "+590", GU: "+1", GT: "+502", GG: "+44", GY: "+592",
  GF: "+594", GN: "+224", GQ: "+240", GW: "+245", HT: "+509", HN: "+504", HK: "+852", HU: "+36",
  YE: "+967", CX: "+61", IM: "+44", NF: "+672", AX: "+358", KY: "+1", CC: "+61", CK: "+682",
  FO: "+298", FK: "+500", MP: "+1", MH: "+692", SB: "+677", TC: "+1", VG: "+1", VI: "+1",
  IN: "+91", ID: "+62", IR: "+98", IQ: "+964", IE: "+353", IS: "+354", IL: "+972", IT: "+39",
  JM: "+1", JP: "+81", JE: "+44", JO: "+962", KI: "+686", KW: "+965", LA: "+856", LS: "+266",
  LV: "+371", LB: "+961", LR: "+231", LY: "+218", LI: "+423", LT: "+370", LU: "+352", MO: "+853",
  MK: "+389", MG: "+261", MY: "+60", MW: "+265", MV: "+960", ML: "+223", MT: "+356", MA: "+212",
  MQ: "+596", MU: "+230", MR: "+222", YT: "+262", MX: "+52", MM: "+95", FM: "+691", MZ: "+258",
  MD: "+373", MC: "+377", MN: "+976", ME: "+382", MS: "+1", NA: "+264", NR: "+674", NP: "+977",
  NI: "+505", NE: "+227", NG: "+234", NU: "+683", NO: "+47", NC: "+687", NZ: "+64", OM: "+968",
  NL: "+31", BQ: "+599", PW: "+680", PS: "+970", PA: "+507", PG: "+675", PK: "+92", PY: "+595",
  PE: "+51", PF: "+689", PL: "+48", PR: "+1", PT: "+351", KE: "+254", KG: "+996", GB: "+44",
  CF: "+236", DO: "+1", CZ: "+420", RE: "+262", RO: "+40", RW: "+250", RU: "+7", EH: "+212",
  WS: "+685", AS: "+1", SM: "+378", SH: "+290", LC: "+1", BL: "+590", KN: "+1", MF: "+590",
  PM: "+508", ST: "+239", VC: "+1", SN: "+221", SL: "+232", RS: "+381", SC: "+248", SY: "+963",
  SO: "+252", LK: "+94", SD: "+249", SS: "+211", SE: "+46", CH: "+41", SR: "+597", SJ: "+47",
  TH: "+66", TW: "+886", TJ: "+992", TZ: "+255", IO: "+246", TL: "+670", TG: "+228", TK: "+690",
  TO: "+676", TT: "+1", TN: "+216", TM: "+993", TR: "+90", TV: "+688", UA: "+380", UG: "+256",
  UY: "+598", UZ: "+998", VU: "+678", VA: "+39", VE: "+58", VN: "+84", WF: "+681", ZM: "+260",
  ZW: "+263"
};

const DDI_OPTIONS = [...COUNTRY_OPTIONS]
  .filter((c) => COUNTRY_DDI_MAP[c.value])
  .sort((a, b) => a.value.localeCompare(b.value))
  .map((c) => ({ code: COUNTRY_DDI_MAP[c.value], country: c.value, label: `${c.value} (${COUNTRY_DDI_MAP[c.value]})` }));

function getFullPhone() {
  const raw = String(formData.telefone || "").trim();
  if (!isForeigner()) return raw;
  const ddi = String(formData.telefoneDdi || "").trim();
  if (!ddi) return raw;
  if (!raw) return "";
  if (raw.startsWith("+")) return raw;
  return `${ddi} ${raw}`;
}

const STEPS = [
  {
    title: { pt: "Como você deseja se cadastrar?", en: "How would you like to register?", es: "¿Cómo deseas registrarte?" },
    description: {
      pt: "Escolha uma opção para continuar para o cadastro.",
      en: "Choose an option to continue to registration.",
      es: "Elige una opción para continuar con el registro.",
    },
    fields: [
      {
        id: "relacao",
        label: { pt: "Tipo de cadastro *", en: "Registration type *", es: "Tipo de registro *" },
        type: "radio",
        required: true,
        full: true,
        options: [
          { value: "PF", label: { pt: "Pessoa Física", en: "Individual", es: "Particular" } },
          { value: "PJ", label: { pt: "Pessoa Jurídica", en: "Legal entity", es: "Empresa" } },
          { value: "VIA_TOKEN", label: { pt: "Via Token", en: "By Token", es: "Mediante Token" } },
        ],
      },
      {
        id: "tokenRelation",
        label: { pt: "Tipo de inscrição via token *", en: "Token registration type *", es: "Tipo de inscripción con token *" },
        type: "radio",
        required: true,
        full: true,
        options: [
          { value: "PARCEIRO", label: { pt: "Indicação parceiro", en: "Partner referral", es: "Indicación de socio" } },
          { value: "TOKEN", label: { pt: "Enviado corporativo", en: "Corporate participant", es: "Participante corporativo" } },
        ],
      },
      { id: "token", label: { pt: "Token de inscrição *", en: "Registration token *", es: "Token de inscripción *" }, type: "text", required: true, validateToken: true, uppercase: true },
    ],
  },
    {
    title: { pt: "Inscrição", en: "Enrollment", es: "Inscripción" },
    description: {
      pt: "Preencha seus dados pessoais e profissionais.",
      en: "Fill in your personal and professional information.",
      es: "Complete sus datos personales y profesionales.",
    },
    fields: [
      {
        id: "cpf",
        label: { pt: "CPF *", en: "CPF *", es: "CPF *" },
        type: "text",
        required: true,
        full: true,
        mask: "cpf",
        validateCpf: true,
      },
      {
        id: "fullName",
        label: { pt: "Nome Completo *", en: "Full Name *", es: "Nombre Completo *" },
        type: "text",
        required: true,
        full: true,
      },
      {
        id: "razaoSocial",
        label: { pt: "Razão Social *", en: "Legal name *", es: "Razón social *" },
        type: "text",
        required: true,
        full: true,
        onlyFor: "PJ",
      },
      {
        id: "estrangeiro",
        label: { pt: "Estrangeiro", en: "Foreigner", es: "Extranjero" },
        type: "checkbox",
        full: true,
      },
      {
        id: "empresa",
        label: { pt: "Empresa *", en: "Company *", es: "Empresa *" },
        type: "select",
        required: true,
        options: DEFAULT_EMPRESA_OPTIONS,
      },
      {
        id: "segmento",
        label: { pt: "Segmento *", en: "Segment *", es: "Segmento *" },
        type: "select",
        required: true,
        options: ["Aquecimento", "Ventilação", "Ar Condicionado", "Refrigeração"],
      },
      {
        id: "atuacao",
        label: { pt: "Atuação *", en: "Field of Work *", es: "Actuación *" },
        type: "select",
        required: true,
        options: ["Residencial", "Comercial", "Industrial","Saúde/hospitalar"],
      },
      {
        id: "cidade",
        label: { pt: "Cidade *", en: "City *", es: "Ciudad *" },
        type: "text",
        required: true,
      },
      {
    id: "telefone",
        label: { pt: "Telefone / WhatsApp *", en: "Phone / WhatsApp *", es: "Teléfono / WhatsApp *" },
        type: "tel",
        required: true,
        mask: "phone",
        validatePhone: true,
      },
      {
        id: "email",
        label: { pt: "E-mail *", en: "E-mail *", es: "Correo electrónico *" },
        type: "email",
        required: true,
        validateEmail: true,
      },
      {
        id: "cepCobranca",
        label: { pt: "CEP *", en: "ZIP code *", es: "Código Postal *" },
        type: "text",
        required: true,
        mask: "cep",
        validateCep: true,
      },
      {
        id: "enderecoCobranca",
        label: { pt: "Rua / Logradouro *", en: "Street *", es: "Calle *" },
        type: "text",
        required: true,
        full: true,
      },
      {
        id: "numeroEnderecoCobranca",
        label: { pt: "Número *", en: "Number *", es: "Número *" },
        type: "text",
        required: true,
      },
      {
        id: "bairroCobranca",
        label: { pt: "Bairro *", en: "District *", es: "Barrio *" },
        type: "text",
        required: true,
      },
      {
        id: "complementoCobranca",
        label: { pt: "Complemento", en: "Complement", es: "Complemento" },
        type: "text",
      },
      {
        id: "cidadeCobranca",
        label: { pt: "Cidade *", en: "City *", es: "Ciudad *" },
        type: "text",
        required: true,
      },
      {
        id: "estadoCobranca",
        label: { pt: "Estado *", en: "State *", es: "Estado *" },
        type: "select",
        required: true,
        options: BRAZIL_STATE_OPTIONS,
      },
      {
        id: "paisCobranca",
        label: { pt: "País *", en: "Country *", es: "País *" },
        type: "select",
        required: true,
        options: COUNTRY_OPTIONS,
      },
    ],
  },
  {
    title: { pt: "Turmas", en: "Course classes", es: "Clases del curso" },
    description: {
      pt: "",
      en: "",
      es: "",
    },
    fields: [
      { id: "turmas", label: { pt: "Turmas *", en: "Classes *", es: "Clases *" }, type: "select", options: [], required: true, full: true },
      {
        id: "vagasDesejadas",
        label: { pt: "Vagas desejadas *", en: "Requested seats *", es: "Cupos deseados *" },
        type: "select",
        required: true,
        options: Array.from({ length: 10 }, (_, index) => ({
          value: String(index + 1),
          label: `${index + 1} ${index === 0 ? "vaga" : "vagas"}`
        })),
        onlyFor: "PJ",
      },
    ],
  },
  {
      title: { pt: "Termo de Inscrição", en: "Enrollment Terms", es: "Término de Inscripción" },
      description: {
        pt: "Leia e aceite os termos para concluir sua inscrição.",
        en: "Read and accept the terms to complete your registration.",
        es: "Lea y acepte los términos para completar su registro.",
      },
      fields: [
        // Checkboxes de termos
        {
          id: "termImage",
          label: {
            pt: "Declaro que li e concordo com a cessão de direitos de imagem",
            en: "I declare that I have read and agree to the assignment of image rights",
            es: "Declaro que he leído y acepto la cesión de derechos de imagen"
          },
          type: "checkbox",
          required: true,
          full: true
        },
        {
          id: "termCosts",
          label: {
            pt: "Declaro que li e concordo que o inscrito é responsável pelos seus próprios gastos como passagens, hospedagens e afins.",
            en: "I declare that I have read and agree that the enrollee is responsible for their own expenses.",
            es: "Declaro que he leído y acepto que el inscrito es responsable de sus propios gastos."
          },
          type: "checkbox",
          required: true,
          full: true
        }
      ],
      cancellationLink: {
        url: "/docs/politica-de-cancelamento.pdf",
        downloadName: "Politica_de_Cancelamento_Full_Gauge.pdf",
        label: {
          pt: "Leia a Política de Cancelamento",
          en: "Read Cancellation Policy",
          es: "Leer Política de Cancelación"
        },
        mobileLabelKey: "cancellationLinkMobileLabel"
      },
      termsLink: {
        url: "/docs/termo-de-uso.pdf",
        downloadName: "Termos_de_Uso_Full_Gauge.pdf",
        label: { pt: "Leia os Termos de Uso", en: "Read Terms of Use", es: "Leer Términos de Uso" },
        mobileLabelKey: "termsLinkMobileLabel"
    },
  },
  {
    title: { pt: "Pagamento", en: "Payment", es: "Pago" },
    description: {
      pt: "Escolha a forma de pagamento para gerar o link do iPag.",
      en: "Choose the payment method to generate the iPag link.",
      es: "Elija el método de pago para generar el enlace de iPag.",
    },
    fields: [
      {
        id: "formaPagamento",
        label: { pt: "Forma de pagamento *", en: "Payment method *", es: "Método de pago *" },
        type: "radio",
        required: true,
        full: true,
        options: [
          { value: "pix", label: { pt: "Pix", en: "Pix", es: "Pix" } },
          { value: "creditcard", label: { pt: "Cartão de crédito", en: "Credit card", es: "Tarjeta de crédito" } },
        ],
      },
    ],
  }
];

const DIRECT_COMPLETION_STEP = {
  id: "conclusion",
  title: { pt: "Conclusão", en: "Completion", es: "Conclusión" },
  description: { pt: "", en: "", es: "" },
  fields: [],
};

// ─── Estado ───────────────────────────────────────────────────────────────────
let currentStep = 0;
let currentLang = "pt";
let formData = {};
let directCompletionStatus = null;

function isDirectRegistration() {
  return ["PARCEIRO", "TOKEN"].includes(formData.relacao);
}

function usesCompletionStep() {
  return isDirectRegistration() || isWaitlistRegistration() || Boolean(directCompletionStatus);
}

function getRegistrationSteps() {
  return usesCompletionStep() ? [...STEPS.slice(0, -1), DIRECT_COMPLETION_STEP] : STEPS;
}

function isCurrentStepSubmitStep() {
  const steps = getRegistrationSteps();
  if (isDirectRegistration()) {
    return currentStep === STEPS.findIndex((s) => !!s.termsLink);
  }
  return currentStep === steps.length - 1;
}
let pendingAction = null;
let isFetchingTurmas = false;
let turmasLoadFailed = false;
let isFetchingEmpresas = false;
let isValidatingToken = false;
let isSubmittingForm = false;
let turmasFromPartnerToken = null;
let allTurmasOptions = [];
let allEmpresaOptions = DEFAULT_EMPRESA_OPTIONS.slice();
let paymentQuote = null;
function supportsForeignerOption(tipoPessoa = formData.tipoPessoa) {
  return ["PF", "PJ", "Enviado corporativo"].includes(tipoPessoa);
}

function isForeigner() {
  if (!supportsForeignerOption()) {
    return false;
  }
  if (typeof formData.estrangeiro === "boolean") {
    return formData.estrangeiro;
  }
  return currentLang !== "pt";
}

const FOREIGNER_OPTIONAL_ADDRESS_FIELDS = [
  "cepCobranca",
  "enderecoCobranca",
  "numeroEnderecoCobranca",
  "bairroCobranca",
  "complementoCobranca",
];

const FOREIGNER_ADDRESS_ORDER = [
  "paisCobranca",
  "cepCobranca",
  "cidadeCobranca",
  "bairroCobranca",
  "enderecoCobranca",
  "numeroEnderecoCobranca",
  "complementoCobranca",
  "estadoCobranca",
];

function getOrderedStepFields(step) {
  if (!isForeigner()) return step.fields;
  const firstAddressIndex = step.fields.findIndex((f) => FOREIGNER_ADDRESS_ORDER.includes(f.id));
  if (firstAddressIndex === -1) return step.fields;

  const byId = new Map(step.fields.map((f) => [f.id, f]));
  const reorderedAddress = FOREIGNER_ADDRESS_ORDER.map((id) => byId.get(id)).filter(Boolean);
  const before = step.fields.slice(0, firstAddressIndex).filter((f) => !FOREIGNER_ADDRESS_ORDER.includes(f.id));
  const after = step.fields.slice(firstAddressIndex).filter((f) => !FOREIGNER_ADDRESS_ORDER.includes(f.id));
  return [...before, ...reorderedAddress, ...after];
}

function isRequiredField(field) {
  const foreigner = isForeigner();
  return field.required
    && !(foreigner && FOREIGNER_OPTIONAL_ADDRESS_FIELDS.includes(field.id));
}
const PAYMENT_WINDOW_NAME = "fgIpagPaymentWindow";
let paymentStatusTimer = null;
let paymentReference = "";
let turnstileSiteKey = "";
let paymentSimulationEnabled = false;
let turnstileToken = "";
let turnstileWidgetId = null;
let waitlistSubmitted = false;
let cepLookupTimer = null;
let cepLookupSequence = 0;
const cepAutofillValues = {};
let cpfCnpjLookupTimer = null;
let cpfCnpjLookupSequence = 0;
let lastLookedUpCpfCnpj = "";
const cpfCnpjLockedFields = new Set();

// ─── Utilitários ──────────────────────────────────────────────────────────────
function t(key) {
  return (i18n[currentLang] || i18n.pt)[key] || key;
}

function formatMessage(template, values = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) =>
    values[key] !== undefined ? values[key] : `{${key}}`
  );
}

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

async function loadPaymentTaxes() {
  const container = document.getElementById("paymentTaxes");
  if (!container) return;
  paymentQuote = null;
  container.setAttribute("aria-busy", "true");
  container.innerHTML = '<p class="payment-tax-loading" role="status"><span class="payment-awaiting-loader" aria-hidden="true"></span>Carregando valores e impostos...</p>';
  for (const id of ["paymentAmountPerSlot", "paymentTotalAmount"]) {
    document.getElementById(id).textContent = t("loading");
  }
  renderButtons();
  try {
    // shortcut: curso fixo TREIN-0001, substituir pelo curso da turma quando houver esse vínculo.
    const params = new URLSearchParams({ cursoId: "TREIN-0001" });
    if (formData.tipoPessoa) params.set("tipoPessoa", formData.tipoPessoa);
    const doc = String(formData.cpf || "").trim();
    if (formData.tipoPessoa === "PJ") {
      if (doc) params.set("cnpj", doc);
    } else {
      if (doc) params.set("cpf", doc);
    }
    const municipio = String(formData.cidadeCobranca || formData.cidade || "").trim();
    if (municipio) params.set("municipio", municipio);
    const foreigner = isForeigner();
    const pais = String(formData.paisCobranca || (foreigner ? "" : "BR")).trim().toUpperCase();
    if (pais) params.set("pais", pais);
    params.set("estrangeiro", String(Boolean(foreigner)));

    const response = await fetch(`/api/impostos?${params}`, { cache: "no-store" });
    if (!response.ok) {
      const failure = await response.json();
      if (document.getElementById("paymentTaxes") !== container) return;
      container.innerHTML = '<p role="alert"></p><button type="button">Tentar novamente</button>';
      container.querySelector("p").textContent = `Não foi possível carregar os impostos.${/^tax_[a-z_]+$/.test(failure.code) ? ` Código: ${failure.code}.` : ""}${Number.isInteger(failure.upstreamStatus) ? ` Serviço externo: HTTP ${failure.upstreamStatus}.` : ""}`;
      container.querySelector("button").addEventListener("click", loadPaymentTaxes);
      return;
    }
    const data = await response.json();
    const money = (value) => escapeHtml(new Intl.NumberFormat(currentLang, {
      style: "currency", currency: data.moeda
    }).format(value));
    const quote = getPaymentQuote(formData, data);
    if (!quote) throw new Error("price unavailable");
    const scenarios = [quote.scenario];
    const taxes = new Map();
    const key = (tax) => JSON.stringify([tax.codigo, tax.retido]);
    for (const scenario of scenarios) {
      for (const tax of (Array.isArray(scenario.impostos) ? scenario.impostos : [])) taxes.set(key(tax), tax);
    }
    const amountRow = (label, field) => `<tr><th scope="row">${label}</th>${scenarios.map((scenario) => `<td>${money(scenario[field] ?? 0)}</td>`).join("")}</tr>`;
    const html = `<div class="payment-tax-table-wrap" tabindex="0" role="region" aria-label="Impostos do curso">
        <table class="payment-tax-table">
          <caption>Impostos do curso — ${escapeHtml(data.dataCalculo)} · Base: ${escapeHtml(data.quantidade)}</caption>
          <thead><tr><th scope="col">Tributo</th>${scenarios.map((scenario) => `<th scope="col">${escapeHtml(scenario.descricao || scenario.tipo)}</th>`).join("")}</tr></thead>
          <tbody>
            ${Array.from(taxes, ([taxKey, tax]) => `<tr><th scope="row">${escapeHtml(tax.descricao)}${tax.retido ? " — retido" : ""}</th>${scenarios.map((scenario) => {
              const item = (Array.isArray(scenario.impostos) ? scenario.impostos : []).find((entry) => key(entry) === taxKey);
              return `<td>${item ? `${money(item.valor)}<br><small>${escapeHtml(item.aliquotaOuValor)} ${escapeHtml(item.unidade || "")}</small>` : "—"}</td>`;
            }).join("")}</tr>`).join("")}
          </tbody>
          <tfoot>${amountRow("Retenções", "retencoes")}</tfoot>
        </table>
      </div>`;
    if (document.getElementById("paymentTaxes") === container) {
      paymentQuote = quote;
      container.innerHTML = html;
      document.getElementById("paymentAmountPerSlot").textContent = formatCurrency(quote.amountPerSlot);
      document.getElementById("paymentTotalAmount").textContent = formatCurrency(quote.totalAmount);
    }
  } catch {
    if (document.getElementById("paymentTaxes") !== container) return;
    container.innerHTML = '<p role="alert">Não foi possível carregar os impostos.</p><button type="button">Tentar novamente</button>';
    container.querySelector("button").addEventListener("click", loadPaymentTaxes);
  } finally {
    if (document.getElementById("paymentTaxes") === container) {
      container.setAttribute("aria-busy", "false");
      if (!paymentQuote) {
        document.getElementById("paymentAmountPerSlot").textContent = "—";
        document.getElementById("paymentTotalAmount").textContent = "—";
      }
      renderButtons();
    }
  }
}

function getSelectedTurma() {
  const field = STEPS.find((step) => step.fields.some((item) => item.id === "turmas"))?.fields.find((item) => item.id === "turmas");
  return field?.options?.find((option) => typeof option === "object" && option.value === formData.turmas) || null;
}

function getRequestedSlots() {
  return formData.tipoPessoa === "PJ" ? Number(formData.vagasDesejadas) || 0 : 1;
}

function getPaymentAmount() {
  return paymentQuote?.totalAmount ?? null;
}

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

function getTermsLinkLabel() {
  if (isMobileDevice()) {
    return t("termsLinkMobileLabel");
  }
  const termsStep = STEPS.find((s) => s.termsLink);
  return termsStep.termsLink.label[currentLang] || termsStep.termsLink.label.pt;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function lineBreaksToHtml(value) {
  return escapeHtml(value).replace(/\r\n|\r|\n/g, "<br>");
}

function clearRequiredEmptyState(fieldId) {
  const wrap = document.getElementById(`field-wrap-${fieldId}`);
  const input = document.getElementById(fieldId);

  wrap?.classList.remove("required-empty-group");
  input?.classList.remove("required-empty");
  input?.closest(".checkbox-chip")?.classList.remove("required-empty-chip");
}

function isDisposableEmail(email) {
  const domain = email.split('@')[1]?.toLowerCase();
  return DISPOSABLE_DOMAINS.includes(domain);
}

function isValidCpf(value) {
  const digits = String(value).replace(/\D/g, "");
  if (digits.length !== 11 || /^([0-9])\1{10}$/.test(digits)) return false;

  const calculateDigit = (length) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(digits[i]) * (length + 1 - i);
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };

  return calculateDigit(9) === Number(digits[9]) && calculateDigit(10) === Number(digits[10]);
}

function mountTurnstileWidget() {
  const widget = document.getElementById("turnstile-payment-widget");
  if (!widget || !turnstileSiteKey || widget.dataset.rendered === "true") return;
  if (!window.turnstile) {
    window.setTimeout(mountTurnstileWidget, 500);
    return;
  }

  turnstileWidgetId = window.turnstile.render(widget, {
    sitekey: turnstileSiteKey,
    action: "payment-link",
    callback: (token) => {
      turnstileToken = token;
    },
    "expired-callback": () => {
      turnstileToken = "";
    },
    "error-callback": () => {
      turnstileToken = "";
    }
  });
  widget.dataset.rendered = "true";
}

function isValidCnpj(value) {
  const clean = String(value).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!/^[A-Z0-9]{12}\d{2}$/.test(clean) || /^([A-Z0-9])\1{13}$/.test(clean)) return false;

  const calculateDigit = (length) => {
    const weights = length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const sum = weights.reduce((total, weight, index) => total + (clean.charCodeAt(index) - 48) * weight, 0);
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  return calculateDigit(12) === Number(clean[12]) && calculateDigit(13) === Number(clean[13]);
}

function isValidPhone(value) {
  const digits = String(value).replace(/\D/g, "");
  return (digits.length === 10 || digits.length === 11) && !/^([0-9])\1+$/.test(digits);
}

function applyMask(value, mask) {
  if (mask === "cnpj") {
    const alnum = String(value).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 14);
    return alnum.replace(
      /^([A-Z0-9]{0,2})([A-Z0-9]{0,3})([A-Z0-9]{0,3})([A-Z0-9]{0,4})([A-Z0-9]{0,2})$/,
      (_, part1, part2, part3, part4, part5) =>
        [part1, part2 && `.${part2}`, part3 && `.${part3}`, part4 && `/${part4}`, part5 && `-${part5}`].join("")
    );
  }
  const digits = value.replace(/\D/g, "");
  if (mask === "cpf") {
    return digits
      .slice(0, 11)
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1-$2");
  }
  if (mask === "phone") {
    if (digits.length <= 10) {
      return digits.replace(/^(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").trim();
    }
    return digits.slice(0, 11).replace(/^(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").trim();
  }
  if (mask === "cep") {
    return digits.slice(0, 8).replace(/^(\d{5})(\d{0,3})/, "$1-$2").replace(/-$/, "");
  }
  return value;
}

function setCepHelper(message, state = "") {
  const helper = document.getElementById("cepCobranca-helper");
  if (!helper) return;
  helper.textContent = message;
  helper.className = `helper cep-helper${state ? ` cep-helper--${state}` : ""}`;
}

function syncCountryAutocomplete(id) {
  if (id !== "paisCobranca") return;
  const searchEl = document.getElementById("paisCobrancaSearch");
  const selectEl = document.getElementById("paisCobranca");
  if (!searchEl || !selectEl) return;
  searchEl.value = selectEl.value ? getCountryLabel(selectEl.value) : "";
  searchEl.disabled = Boolean(selectEl.disabled);
}

function setAddressFieldValue(id, value) {
  if (!value) return;
  const currentValue = formData[id] || "";
  if (currentValue && cepAutofillValues[id] !== currentValue) return;
  formData[id] = value;
  cepAutofillValues[id] = value;
  const field = document.getElementById(id);
  if (field) {
    field.value = value;
    syncCountryAutocomplete(id);
  }
}

async function lookupCep(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length !== 8) {
    setCepHelper("");
    return;
  }

  const requestId = ++cepLookupSequence;
  setCepHelper(t("cepSearching"), "loading");

  try {
    const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error("ViaCEP indisponível");
    const data = await response.json();
    if (requestId !== cepLookupSequence) return;

    if (data.erro) {
      setCepHelper(t("cepNotFound"), "warning");
      return;
    }

    setAddressFieldValue("enderecoCobranca", data.logradouro);
    setAddressFieldValue("bairroCobranca", data.bairro);
    setAddressFieldValue("cidadeCobranca", data.localidade);
    const state = document.getElementById("estadoCobranca");
    if (data.uf && state && (!state.value || cepAutofillValues.estadoCobranca === state.value)) {
      state.value = data.uf;
      formData.estadoCobranca = data.uf;
      cepAutofillValues.estadoCobranca = data.uf;
    }
    setAddressFieldValue("paisCobranca", "BR");
    setCepHelper(t("cepFound"), "success");
  } catch {
    if (requestId === cepLookupSequence) setCepHelper(t("cepUnavailable"), "warning");
  }
}

function scheduleCepLookup(value) {
  clearTimeout(cepLookupTimer);
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length !== 8) {
    setCepHelper("");
    return;
  }
  cepLookupTimer = setTimeout(() => lookupCep(value), 250);
}

const BRAZIL_STATE_NAMES = {
  acre: "AC", alagoas: "AL", amapa: "AP", amazonas: "AM", bahia: "BA", ceara: "CE",
  "distrito federal": "DF", "espirito santo": "ES", goias: "GO", maranhao: "MA",
  "mato grosso": "MT", "mato grosso do sul": "MS", "minas gerais": "MG", para: "PA",
  paraiba: "PB", parana: "PR", pernambuco: "PE", piaui: "PI", "rio de janeiro": "RJ",
  "rio grande do norte": "RN", "rio grande do sul": "RS", rondonia: "RO", roraima: "RR",
  "santa catarina": "SC", "sao paulo": "SP", sergipe: "SE", tocantins: "TO"
};

function stripAccents(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function normalizeBrazilState(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  const upper = trimmed.toUpperCase();
  if (BRAZIL_STATE_OPTIONS.includes(upper)) return upper;
  return BRAZIL_STATE_NAMES[stripAccents(trimmed).toLowerCase()] || "";
}

function normalizeCountryCode(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  const upper = trimmed.toUpperCase();
  if (COUNTRY_OPTIONS.some((c) => c.value === upper)) return upper;
  const normalized = stripAccents(trimmed).toLowerCase();
  const match = COUNTRY_OPTIONS.find((c) =>
    Object.values(c.label).some((lbl) => stripAccents(lbl).toLowerCase() === normalized)
  );
  return match?.value || "";
}

function normalizeCpfCnpj(value) {
  return String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function formatPhoneForAutofill(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  let digits = raw.replace(/\D/g, "");
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) {
    digits = digits.slice(2);
  }
  return applyMask(digits || raw, "phone");
}

function setCpfHelper(message, state = "") {
  const helper = document.getElementById("cpf-helper");
  if (!helper) return;
  helper.textContent = message;
  helper.className = `helper cep-helper${state ? ` cep-helper--${state}` : ""}`;
}

function unlockCpfCnpjAutofillFields() {
  for (const id of cpfCnpjLockedFields) {
    const el = document.getElementById(id);
    if (el) {
      el.disabled = false;
      syncCountryAutocomplete(id);
    }
    document.getElementById(`field-wrap-${id}`)?.classList.remove("field-wrap--locked");
  }
  cpfCnpjLockedFields.clear();
}

function setAutofillFieldValue(id, value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return false;
  formData[id] = trimmed;
  cpfCnpjLockedFields.add(id);
  clearRequiredEmptyState(id);
  const el = document.getElementById(id);
  if (el) {
    el.value = trimmed;
    el.disabled = true;
    el.classList.remove("invalid");
    syncCountryAutocomplete(id);
  }
  const wrap = document.getElementById(`field-wrap-${id}`);
  if (wrap) {
    wrap.classList.remove("invalid-group");
    wrap.classList.add("field-wrap--locked");
  }
  return true;
}

function applyCpfCnpjAutofill(data) {
  if (!data || data.exists !== true) return;
  unlockCpfCnpjAutofillFields();

  setAutofillFieldValue("fullName", data.nome);
  if (formData.tipoPessoa === "PJ") {
    setAutofillFieldValue("razaoSocial", data.razaoSocial);
  }

  if (setAutofillFieldValue("email", data.email)) {
    const emailVal = formData.email;
    const errSpan = document.getElementById("email-error");
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal) && !isDisposableEmail(emailVal) && errSpan) {
      errSpan.textContent = "";
    }
  }

  const formattedPhone = formatPhoneForAutofill(data.telefone);
  if (setAutofillFieldValue("telefone", formattedPhone)) {
    const errSpan = document.getElementById("telefone-error");
    if (isValidPhone(formattedPhone) && errSpan) {
      errSpan.textContent = "";
    }
  }

  clearTimeout(cepLookupTimer);
  cepLookupSequence += 1;

  const rawCep = String(data.cep || "").trim();
  const maskedCep = rawCep ? applyMask(rawCep, "cep") : "";
  if (setAutofillFieldValue("cepCobranca", maskedCep)) {
    const errSpan = document.getElementById("cepCobranca-error");
    if (/^\d{5}-?\d{3}$/.test(maskedCep) && errSpan) {
      errSpan.textContent = "";
    }
  }

  const hasAddress = [data.endereco, data.bairro, data.cidade].some((v) => String(v || "").trim());
  if (hasAddress) setCepHelper("");

  setAutofillFieldValue("enderecoCobranca", data.endereco);
  setAutofillFieldValue("numeroEnderecoCobranca", data.numero);
  setAutofillFieldValue("complementoCobranca", data.complemento);
  setAutofillFieldValue("bairroCobranca", data.bairro);
  setAutofillFieldValue("cidadeCobranca", data.cidade);

  const normalizedState = normalizeBrazilState(data.estado);
  if (normalizedState) setAutofillFieldValue("estadoCobranca", normalizedState);

  const normalizedCountry = normalizeCountryCode(data.pais);
  if (normalizedCountry) setAutofillFieldValue("paisCobranca", normalizedCountry);

  if (supportsForeignerOption()) {
    cpfCnpjLockedFields.add("estrangeiro");
    const estrangeiroEl = document.getElementById("estrangeiro");
    if (estrangeiroEl) estrangeiroEl.disabled = true;
    document.getElementById("field-wrap-estrangeiro")?.classList.add("field-wrap--locked");
  }

  if (maskedCep && !String(data.endereco || "").trim()) {
    scheduleCepLookup(maskedCep);
  }
}

async function lookupCpfCnpj(value) {
  const normalized = normalizeCpfCnpj(value);
  if (!normalized || isForeigner()) return;

  const requestId = ++cpfCnpjLookupSequence;
  lastLookedUpCpfCnpj = normalized;
  setCpfHelper(t("cpfCnpjSearching"), "loading");

  try {
    const response = await fetch("/api/validate-cpf-cnpj", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cpf_cnpj: normalized })
    });
    if (requestId !== cpfCnpjLookupSequence || isForeigner()) return;
    if (normalizeCpfCnpj(formData.cpf) !== normalized) return;

    if (!response.ok) {
      setCpfHelper("");
      return;
    }

    const data = await response.json();
    if (requestId !== cpfCnpjLookupSequence || isForeigner()) return;
    if (normalizeCpfCnpj(formData.cpf) !== normalized) return;

    if (data?.exists === true) {
      applyCpfCnpjAutofill(data);
      setCpfHelper(t("cpfCnpjFound"), "success");
    } else {
      unlockCpfCnpjAutofillFields();
      setCpfHelper("");
    }
  } catch {
    if (requestId === cpfCnpjLookupSequence) setCpfHelper("");
  }
}

function resetCpfCnpjLookup() {
  clearTimeout(cpfCnpjLookupTimer);
  cpfCnpjLookupTimer = null;
  cpfCnpjLookupSequence += 1;
  lastLookedUpCpfCnpj = "";
  unlockCpfCnpjAutofillFields();
  setCpfHelper("");
}

function scheduleCpfCnpjLookup(value, isCnpjField) {
  clearTimeout(cpfCnpjLookupTimer);
  const isValid = isCnpjField ? isValidCnpj(value) : isValidCpf(value);
  if (!isValid || isForeigner()) {
    cpfCnpjLookupSequence += 1;
    lastLookedUpCpfCnpj = "";
    unlockCpfCnpjAutofillFields();
    setCpfHelper("");
    return;
  }
  const normalized = normalizeCpfCnpj(value);
  if (normalized === lastLookedUpCpfCnpj) return;
  cpfCnpjLookupTimer = setTimeout(() => lookupCpfCnpj(value), 250);
}

function normalizeTurmaOption(turma) {
  if (!turma) return null;

  if (typeof turma === "string") {
    const value = turma.trim();
    if (!value) return null;
    return { value, label: value };
  }

  const value =
    turma.value ||
    turma.id ||
    turma.FG_TRAININGCLASSID ||
    turma.codigo_turma ||
    turma.classId ||
    turma.classID ||
    turma.code ||
    turma.CODIGO_TURMA ||
    "";

  if (!value) return null;

  const labelSource =
    turma.label ||
    turma.name ||
    turma.NAME ||
    turma.title ||
    turma.titulo ||
    value;

  const label =
    typeof labelSource === "object"
      ? labelSource[currentLang] || labelSource.pt || labelSource.en || labelSource.es || value
      : labelSource;

  return {
    value: String(value),
    label: String(label),
    availableSlots: Number.isFinite(Number(turma.availableSlots)) ? Math.max(0, Number(turma.availableSlots)) : null
  };
}

function formatTurmaAvailability(option) {
  if (!option || option.availableSlots === null || option.availableSlots === undefined) {
    return { text: t("availabilityUnknown"), state: "unknown" };
  }
  if (option.availableSlots === 0) {
    return { text: t("noAvailableSlots"), state: "empty" };
  }
  return {
    text: formatMessage(t("availableSlots"), { count: option.availableSlots }),
    state: "available"
  };
}

function updateTurmaAvailabilityMessage(value) {
  const helper = document.getElementById("turma-availability-helper");
  if (!helper) return;
  const field = STEPS.find((step) => step.fields.some((item) => item.id === "turmas"))?.fields.find((item) => item.id === "turmas");
  const option = field?.options?.find((item) => typeof item === "object" && item.value === value);
  if (!option) {
    helper.textContent = "";
    helper.className = "turma-availability-panel";
    return;
  }
  const availability = formatTurmaAvailability(option);
  if (isDirectRegistration() && availability.state === "unknown") {
    helper.textContent = "";
    helper.className = "turma-availability-panel";
    return;
  }
  helper.textContent = availability.text;
  helper.className = `turma-availability-panel turma-availability-panel--${availability.state}`;
}

function selectedTurmaHasNoSeats() {
  const field = STEPS.find((step) => step.fields.some((item) => item.id === "turmas"))?.fields.find((item) => item.id === "turmas");
  const option = field?.options?.find((item) => typeof item === "object" && item.value === formData.turmas);
  return option ? formatTurmaAvailability(option).state === "empty" : false;
}

function isWaitlistRegistration() {
  return Boolean(formData.listaEspera) && selectedTurmaHasNoSeats();
}

function applyPartnerTurmaSelection(turmaOption) {
  turmasFromPartnerToken = turmaOption;

  if (!turmaOption) {
    delete formData.turmas;
    delete formData.turmasLocked;
    updateTurmasFieldOptions();
    return;
  }

  formData.turmas = turmaOption.value;
  formData.turmasLocked = true;
  updateTurmasFieldOptions();
}

function updateTurmasFieldOptions() {
  const turmasStep = STEPS.find((s) => s.fields.some((f) => f.id === "turmas"));
  if (!turmasStep) return;

  const field = turmasStep.fields.find((f) => f.id === "turmas");
  if (!field) return;

  if (turmasFromPartnerToken) {
    const matched = allTurmasOptions.find((item) => item.value === turmasFromPartnerToken.value);
    const mergedOption = matched && (turmasFromPartnerToken.availableSlots === null || turmasFromPartnerToken.availableSlots === undefined)
      ? { ...turmasFromPartnerToken, availableSlots: matched.availableSlots }
      : turmasFromPartnerToken;
    field.options = [mergedOption];
    formData.turmas = mergedOption.value;
    formData.turmasLocked = true;
    return;
  }

  field.options = allTurmasOptions;
  delete formData.turmasLocked;
}

// ─── Render ───────────────────────────────────────────────────────────────────
function scrollToWizardTop() {
  if (window.innerWidth <= 1080) {
    document.querySelector(".wizard-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateBrandDetailsToggleLabel() {
  const toggleBtn = document.getElementById("brandDetailsToggle");
  const card = document.querySelector(".brand-card");
  if (!toggleBtn || !card) return;
  const expanded = card.classList.contains("is-expanded");
  toggleBtn.setAttribute("aria-expanded", String(expanded));
  const labelSpan = toggleBtn.querySelector("span");
  if (labelSpan) {
    labelSpan.textContent = t(expanded ? "brandDetailsHide" : "brandDetailsShow");
  }
}

function renderStepper() {
  const stepper = document.getElementById("stepper");
  if (!stepper) return;
  stepper.innerHTML = getRegistrationSteps().map((s, i) => {
    const cls = i < currentStep ? "done" : i === currentStep ? "active" : "";
    const label = s.title[currentLang] || s.title.pt;
    return `<div class="step-item ${cls}">
      <span class="step-label"><span class="step-prefix">${t("stepLabel")} </span>${i + 1}</span>
      <strong>${label}</strong>
    </div>`;
  }).join("");
}

function renderProgress() {
  const steps = getRegistrationSteps();
  const pct = Math.round(((currentStep + 1) / steps.length) * 100);
  const fill = document.getElementById("progressFill");
  const val = document.getElementById("progressValue");
  const counter = document.getElementById("stepCounter");
  if (fill) { fill.style.width = pct + "%"; fill.setAttribute("aria-valuenow", pct); }
  if (val) val.textContent = pct + "%";
  if (counter) {
    counter.textContent = t("stepCounter")
      .replace("{current}", String(currentStep + 1))
      .replace("{total}", String(steps.length));
  }
  const summary = document.getElementById("registrationTypeSummary");
  if (summary) {
    const value = ["VIA_TOKEN", "PARCEIRO", "TOKEN"].includes(formData.relacao) ? formData.relacao : formData.tipoPessoa;
    const option = STEPS[0].fields.flatMap((field) => field.options || []).find((option) => option.value === value);
    summary.hidden = !option;
    summary.textContent = option ? `${t("selectedRegistrationType")}: ${option.label[currentLang] || option.label.pt}` : "";
  }
}

function attachCountryAutocomplete() {
  const searchEl = document.getElementById("paisCobrancaSearch");
  const listEl = document.getElementById("paisCobrancaDropdown");
  const selectEl = document.getElementById("paisCobranca");
  if (!searchEl || !listEl || !selectEl) return;

  let activeIndex = -1;
  let filtered = [];

  const closeList = () => {
    listEl.hidden = true;
    searchEl.setAttribute("aria-expanded", "false");
    activeIndex = -1;
  };

  const selectCountry = (code) => {
    selectEl.value = code;
    searchEl.value = getCountryLabel(code);
    selectEl.dispatchEvent(new Event("input", { bubbles: true }));
    closeList();
  };

  const renderList = (query) => {
    const normalized = stripAccents(query).trim().toLowerCase();
    const options = getSortedCountryOptions();
    filtered = normalized
      ? options.filter((opt) => {
          const label = stripAccents(opt.label[currentLang] || opt.label.pt).toLowerCase();
          return label.includes(normalized) || opt.value.toLowerCase().includes(normalized);
        })
      : options;

    activeIndex = filtered.length ? 0 : -1;
    if (!filtered.length) {
      listEl.innerHTML = `<li class="country-autocomplete-empty">${escapeHtml(t("countryNoResults"))}</li>`;
    } else {
      listEl.innerHTML = filtered
        .map((opt, idx) => {
          const label = opt.label[currentLang] || opt.label.pt;
          return `<li class="country-autocomplete-option${idx === activeIndex ? " is-active" : ""}" role="option" data-value="${escapeHtml(opt.value)}" aria-selected="${idx === activeIndex ? "true" : "false"}">
            <span>${escapeHtml(label)}</span>
            <span class="country-autocomplete-code">${escapeHtml(opt.value)}</span>
          </li>`;
        })
        .join("");
    }
    listEl.hidden = false;
    searchEl.setAttribute("aria-expanded", "true");
  };

  searchEl.addEventListener("focus", () => {
    if (!searchEl.disabled) renderList(searchEl.value === getCountryLabel(selectEl.value) ? "" : searchEl.value);
  });

  searchEl.addEventListener("input", () => {
    searchEl.classList.remove("invalid", "required-empty");
    if (!searchEl.value.trim() && selectEl.value) {
      selectEl.value = "";
      selectEl.dispatchEvent(new Event("input", { bubbles: true }));
    }
    renderList(searchEl.value);
  });

  searchEl.addEventListener("keydown", (event) => {
    if (listEl.hidden && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      renderList(searchEl.value);
      return;
    }
    if (!filtered.length || listEl.hidden) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      activeIndex = (activeIndex + 1) % filtered.length;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      selectCountry(filtered[activeIndex].value);
      return;
    } else if (event.key === "Escape") {
      closeList();
      return;
    } else {
      return;
    }
    listEl.querySelectorAll(".country-autocomplete-option").forEach((el, idx) => {
      el.classList.toggle("is-active", idx === activeIndex);
      el.setAttribute("aria-selected", idx === activeIndex ? "true" : "false");
    });
    listEl.children[activeIndex]?.scrollIntoView({ block: "nearest" });
  });

  listEl.addEventListener("mousedown", (event) => {
    const optionEl = event.target.closest(".country-autocomplete-option");
    if (!optionEl) return;
    event.preventDefault();
    selectCountry(optionEl.dataset.value);
  });

  searchEl.addEventListener("blur", () => {
    closeList();
    searchEl.value = selectEl.value ? getCountryLabel(selectEl.value) : "";
  });

  selectEl.addEventListener("input", () => {
    searchEl.value = selectEl.value ? getCountryLabel(selectEl.value) : "";
  });
}

function renderFields() {
  const step = getRegistrationSteps()[currentStep];
  const container = document.getElementById("formFields");
  const title = document.getElementById("stepTitle");
  const desc = document.getElementById("stepDescription");
  const requiredLegend = document.querySelector(".required-legend");

  if (title) title.textContent = step.title[currentLang] || step.title.pt;
  if (desc) {
    const baseDesc = step.description[currentLang] || step.description.pt || "";
    desc.textContent = baseDesc;
  }
  if (requiredLegend) {
    requiredLegend.hidden = step.id === "conclusion";
  }
  if (!container) return;

  if (step.id === "conclusion") {
    const statusKey = directCompletionStatus || "submitSuccess";
    const messageData = i18n[currentLang]?.[statusKey] || i18n.pt[statusKey];
    container.innerHTML = `<div class="field-wrap full">
      <div id="directCompletionCard" class="status-message show success" role="status" aria-live="polite">
        <div class="status-message-content">
          <div class="status-icon-wrapper">${messageData.icon}</div>
          <div class="status-text-wrapper">
            <h3 class="status-title">${messageData.title}</h3>
            <p class="status-description">${lineBreaksToHtml(messageData.message)}</p>
          </div>
        </div>
      </div>
    </div>`;
    return;
  }

  // Verifica se é a etapa de termos e se há um link para exibir
  const termsStepIndex = STEPS.findIndex((s) => !!s.termsLink);
  const isTermsStep = currentStep === termsStepIndex;
  let termsLinkHtml = '';
  let checkboxesInitiallyDisabled = false;

  if (isTermsStep && step.termsLink) {
    const mobile = isMobileDevice();
    const docIcon = mobile
      ? `<svg class="terms-link-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M12 3v10"></path>
          <path d="M8 11l4 4 4-4"></path>
          <path d="M5 19h14"></path>
        </svg>`
      : `<svg class="terms-link-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"></path>
          <path d="M14 2v5h5"></path>
          <path d="M9 13h6"></path>
          <path d="M9 17h6"></path>
        </svg>`;
    const renderDocLink = (linkConfig, id) => {
      if (!linkConfig) return "";
      const linkText = mobile
        ? t(linkConfig.mobileLabelKey)
        : (linkConfig.label[currentLang] || linkConfig.label.pt);
      const attrs = mobile
        ? `download="${escapeHtml(linkConfig.downloadName || "documento.pdf")}"`
        : `target="_blank" rel="noopener noreferrer"`;
      const visitedClass = id === "termsLink" && formData.termsLinkVisited ? " terms-link-btn--visited" : "";
      return `<a href="${escapeHtml(linkConfig.url)}" ${attrs} id="${id}" class="terms-link-btn${visitedClass}" style="display: inline-flex; align-items: center; gap: 0.55rem;" aria-label="${escapeHtml(linkText)}">
        ${docIcon}
        <span>${escapeHtml(linkText)}</span>
      </a>`;
    };
    termsLinkHtml = `<div class="field-wrap full" style="display: flex; flex-direction: column; align-items: flex-start; gap: 0.75rem; margin-bottom: 1rem;">
      ${renderDocLink(step.cancellationLink, "cancellationPolicyLink")}
      ${renderDocLink(step.termsLink, "termsLink")}
    </div>`;
    if (!formData.termsLinkVisited) {
      checkboxesInitiallyDisabled = true;
    }
  }

  const classSelectionNoticeHtml = step.fields.some((field) => field.id === "turmas") && formData.tipoPessoa === "PJ"
    ? `<div class="payment-step-summary full"><p class="payment-legal-entity-notice">${t("legalEntityTokenNotice")}</p></div>`
    : "";

  const paymentStepHtml = !usesCompletionStep() && currentStep === STEPS.length - 1
    ? `<div class="payment-step-summary payment-step-summary--detailed full">
        <div class="payment-step-summary-heading">${t("paymentSummary")}</div>
        <div class="payment-step-summary-grid">
          <div><span>${t("selectedClass")}</span><strong>${escapeHtml(getSelectedTurma()?.label || formData.turmas || "-")}</strong></div>
          <div><span>${t("requestedSlots")}</span><strong>${getRequestedSlots()}</strong></div>
          <div><span>${t("amountPerSlot")}</span><strong id="paymentAmountPerSlot">${t("loading")}</strong></div>
          <div class="payment-step-total"><span>${t("totalAmount")}</span><strong id="paymentTotalAmount">${t("loading")}</strong></div>
        </div>
        <div id="paymentTaxes" aria-live="polite"><p>Carregando impostos...</p></div>
        <p>${t("paymentSecurity")}</p>
      </div>
      ${turnstileSiteKey ? `<div class="turnstile-payment-wrap full"><div id="turnstile-payment-widget" class="cf-turnstile" data-sitekey="${escapeHtml(turnstileSiteKey)}"></div></div>` : ""}`
    : "";

  const orderedFields = getOrderedStepFields(step);

  container.innerHTML = classSelectionNoticeHtml + paymentStepHtml + termsLinkHtml + orderedFields
    .map((f) => {
      if (f.id === "tokenRelation" && !["VIA_TOKEN", "PARCEIRO", "TOKEN"].includes(formData.relacao)) return "";
      // O campo token é obrigatório para Parceiro e para inscrição com token.
      if (f.id === "token" && !["PARCEIRO", "TOKEN"].includes(formData.relacao)) return "";
      if (f.id === "cidade" && (isDirectRegistration() || ["PF", "PJ"].includes(formData.tipoPessoa))) return "";
      if (["segmento", "atuacao"].includes(f.id) && formData.tipoPessoa === "PJ") return "";
      if (f.id === "estrangeiro" && !supportsForeignerOption()) return "";
      if (f.id === "estadoCobranca" && isForeigner()) return "";
      if (f.onlyFor && formData.tipoPessoa !== f.onlyFor) return "";
      if (f.id === "vagasDesejadas" && !formData.turmas) return "";
      if (f.id === "vagasDesejadas" && selectedTurmaHasNoSeats()) return "";
      if (f.id === "empresa") return "";
      const fieldType = (f.id === "empresa" && formData.relacao === "GERAL") ? "text" : f.type;

      const foreigner = isForeigner();
      const isNifField = f.id === "cpf" && foreigner;
      const isCnpjField = f.id === "cpf" && formData.tipoPessoa === "PJ" && !foreigner;
      const label = isNifField
        ? { pt: "NIF *", en: "NIF *", es: "NIF *" }[currentLang]
        : isCnpjField
          ? { pt: "CNPJ *", en: "CNPJ *", es: "CNPJ *" }[currentLang]
          : f.id === "fullName" && formData.tipoPessoa === "PJ"
            ? { pt: "Nome do responsável *", en: "Responsible person *", es: "Nombre del responsable *" }[currentLang]
            : f.id === "cepCobranca" && foreigner
              ? { pt: "Zip Code", en: "Zip Code", es: "Código Postal" }[currentLang]
              : (f.label[currentLang] || f.label.pt);
      const fieldLabel = isRequiredField(f) ? label : label.replace(/\s*\*$/, "");
      let val = f.id === "relacao"
        ? (["VIA_TOKEN", "PARCEIRO", "TOKEN"].includes(formData.relacao) ? "VIA_TOKEN" : (formData.tipoPessoa || ""))
        : f.id === "tokenRelation"
          ? formData.relacao
          : f.id === "estrangeiro"
            ? isForeigner()
            : (formData[f.id] ?? "");
      const fullClass = f.full ? "full" : "";

      if (fieldType === "select") {
        const isLoading = (f.id === "turmas" && isFetchingTurmas) || (f.id === "empresa" && isFetchingEmpresas);
        const isLocked = (f.id === "empresa" && formData.empresaLocked) || (f.id === "turmas" && formData.turmasLocked) || cpfCnpjLockedFields.has(f.id);
        const helperText = f.id === "turmas" && formData.turmasLocked ? `<p class="helper helper--locked">${t("partnerClassLocked")}</p>` : "";
        
        if (f.multiple && !isLoading) {
          const chips = (f.options || [])
            .map((o) => {
              const isObj = typeof o === "object" && o !== null;
              const optVal = isObj ? o.value : o;
              let optLabel = isObj ? o.label : o;
              if (optLabel && typeof optLabel === "object") optLabel = optLabel[currentLang] || optLabel.pt || optVal;
              
              const isSelected = Array.isArray(val) ? val.includes(optVal) : false;
              
              return `<label class="checkbox-chip${isSelected ? " checkbox-chip--selected" : ""}">
                <input type="checkbox" name="${escapeHtml(f.id)}" value="${escapeHtml(optVal)}"${isSelected ? " checked" : ""}>
                <span>${escapeHtml(optLabel)}</span>
              </label>`;
            })
            .join("");

          if (f.id === "modulos") {
            const descriptions = (f.options || [])
              .map((o) => {
                const isObj = typeof o === "object" && o !== null;
                const optVal = isObj ? o.value : o;
                let optLabel = isObj ? o.label : o;
                if (optLabel && typeof optLabel === "object") optLabel = optLabel[currentLang] || optLabel.pt || optVal;
                const description = isObj ? o.description : "";
                if (!description) return "";
                return `<div class="module-description-item">
                  <strong>${escapeHtml(optLabel)}</strong>
                  <div class="module-description-text">${lineBreaksToHtml(description)}</div>
                </div>`;
              })
              .filter(Boolean)
              .join("");

            return `<div class="field-wrap ${fullClass}" id="field-wrap-${f.id}">
              <label>${label}</label>
              <div class="checkbox-group modules-options" id="${f.id}-group">
                ${chips || `<p class="helper">${t("noItemsAvailable")}</p>`}
              </div>
            </div>
            <div class="field-wrap modules-description-panel" aria-label="${label} - descrições" aria-live="polite">
              <label>Informações do módulo</label>
              <div class="modules-description-header">
                <strong>Confira a descrição de cada módulo</strong>
              </div>
              ${descriptions || `<p class="helper">${t("noItemsAvailable")}</p>`}
            </div>`;
          }

          return `<div class="field-wrap ${fullClass}" id="field-wrap-${f.id}">
            <label>${label}</label>
            <div class="checkbox-group" id="${f.id}-group">
              ${chips || `<p class="helper">${t("noItemsAvailable")}</p>`}
            </div>
          </div>`;
        }

        const placeholder = isLoading ? t("loading") : t("selectOption");
        let selectOptions = f.id === "paisCobranca" ? getSortedCountryOptions() : (f.options || []);
        if (f.id === "vagasDesejadas" && formData.tipoPessoa === "PJ" && formData.turmas) {
          const selectedClass = (STEPS.find((step) => step.fields.some((item) => item.id === "turmas"))?.fields.find((item) => item.id === "turmas")?.options || [])
            .find((option) => typeof option === "object" && option.value === formData.turmas);
          const availableSlots = Math.max(0, Number(selectedClass?.availableSlots || 0));
          selectOptions = Array.from({ length: availableSlots }, (_, index) => ({
            value: String(index + 1),
            label: `${index + 1} ${index === 0 ? "vaga" : "vagas"}`
          }));
          if (Number(val) > availableSlots) {
            formData.vagasDesejadas = "";
            val = "";
          }
        }
        const opts = selectOptions
          .map((o) => {
            const isObj = typeof o === "object" && o !== null;
            const optVal = isObj ? o.value : o;
            let optLabel = isObj ? o.label : o;
            
            // Suporte para traduções ou labels simples vindo da API
            if (optLabel && typeof optLabel === "object") optLabel = optLabel[currentLang] || optLabel.pt || optVal;
            return `<option value="${escapeHtml(optVal)}"${val === optVal ? " selected" : ""}>${escapeHtml(optLabel)}</option>`;
          })
          .join("");
        const selectedTurma = f.id === "turmas"
          ? selectOptions.find((item) => typeof item === "object" && item.value === val)
          : null;
        const selectedAvailability = selectedTurma ? formatTurmaAvailability(selectedTurma) : null;
        const hideDirectUnknownAvailability = isDirectRegistration() && selectedAvailability?.state === "unknown";
        let turmaAvailabilityContent = "";
        let turmaAvailabilityStateClass = "";
        if (f.id === "turmas" && !hideDirectUnknownAvailability) {
          if (selectedAvailability) {
            turmaAvailabilityStateClass = ` turma-availability-panel--${selectedAvailability.state}`;
            turmaAvailabilityContent = escapeHtml(selectedAvailability.text);
          } else if (isFetchingTurmas) {
            turmaAvailabilityContent = escapeHtml(t("loading"));
          } else if (turmasLoadFailed && !selectOptions.length) {
            turmaAvailabilityStateClass = " turma-availability-panel--empty";
            turmaAvailabilityContent = `<span role="alert">${escapeHtml(t("turmasLoadError"))}</span> <button type="button" id="retryTurmasBtn" class="secondary-btn" style="margin-left:0.5rem;padding:0.25rem 0.65rem;font-size:0.85em;">${escapeHtml(t("retryLoadTurmas"))}</button>`;
          } else if (formData.tipoPessoa === "PJ" && !selectOptions.length) {
            turmaAvailabilityContent = escapeHtml(t("noAvailableClasses"));
          } else {
            turmaAvailabilityContent = "Selecione uma turma para consultar as vagas.";
          }
        }
        const turmaAvailability = f.id === "turmas" && !hideDirectUnknownAvailability
          ? `<div id="turma-availability-helper" class="turma-availability-panel${turmaAvailabilityStateClass}" aria-live="polite">${turmaAvailabilityContent}</div>`
          : "";
        const waitingList = f.id === "turmas" && selectedAvailability?.state === "empty"
          ? `<div class="waiting-list-card" id="waiting-list-card">
              <label class="checkbox-chip waiting-list-option" for="listaEspera">
                <input type="checkbox" id="listaEspera" name="listaEspera"${formData.listaEspera ? " checked" : ""}>
                <span>${t("waitingListPrompt")}</span>
              </label>
              <p class="helper waiting-list-note">${t("waitingListSelected")}</p>
              ${formData.tipoPessoa === "PJ" ? `<p class="helper waiting-list-note waiting-list-pj-note" id="waiting-list-pj-note">${t("waitingListPjNotice")}</p>` : ""}
            </div>`
          : "";
        const selectHtml = `<select id="${f.id}" name="${f.id}"${f.id === "paisCobranca" ? ' class="country-autocomplete-select" tabindex="-1" aria-hidden="true"' : ""}${isRequiredField(f) ? " required" : ""}${isLoading || isLocked ? " disabled" : ""}>
            <option value="">${placeholder}</option>${opts}
          </select>`;
        const selectControlHtml = f.id === "turmas" && !hideDirectUnknownAvailability
          ? `<div class="turma-select-row">${selectHtml}${turmaAvailability}</div>`
          : f.id === "paisCobranca"
            ? `<div class="country-autocomplete" id="paisCobrancaAutocomplete">
                <input type="text" id="paisCobrancaSearch" class="country-autocomplete-input" value="${escapeHtml(val ? getCountryLabel(val) : "")}" placeholder="${escapeHtml(t("countrySearchPlaceholder"))}" aria-label="${escapeHtml(t("countrySearchLabel"))}" aria-autocomplete="list" aria-controls="paisCobrancaDropdown" aria-expanded="false" role="combobox" autocomplete="off"${isLoading || isLocked ? " disabled" : ""}>
                <ul id="paisCobrancaDropdown" class="country-autocomplete-list" role="listbox" hidden></ul>
                ${selectHtml}
              </div>`
            : selectHtml;
        return `<div class="field-wrap ${fullClass} ${isLoading ? 'loading-select' : ''} ${isLocked ? 'field-wrap--locked' : ''}" id="field-wrap-${f.id}">
          <label for="${f.id}">${fieldLabel}</label>
          ${selectControlHtml}
          ${helperText}${f.id === "turmas" ? waitingList : ""}
        </div>`;
      }

      if (fieldType === "radio") {
        const radioOptions = f.id === "formaPagamento" && foreigner
          ? f.options.filter((o) => o.value === "creditcard")
          : f.options;
        if (f.id === "formaPagamento" && foreigner && formData.formaPagamento !== "creditcard") {
          formData.formaPagamento = "creditcard";
          val = "creditcard";
        }
        const chips = radioOptions.map((o) => {
          const optLabel = o.label[currentLang] || o.label.pt;
          const checked = val === o.value ? " checked" : "";
          return `<label class="radio-chip${val === o.value ? " radio-chip--selected" : ""}">
            <input type="radio" name="${f.id}" value="${o.value}"${checked}${f.required ? " required" : ""}>
            <span>${optLabel}</span>
          </label>`;
        }).join("");
        return `<div class="field-wrap ${fullClass}" id="field-wrap-${f.id}">
            <label>${fieldLabel}</label>
          <div class="radio-group" role="group" aria-label="${label}" id="${f.id}-group">
            ${chips}
          </div>
        </div>`;
      }

      if (fieldType === "checkbox") {
        const isChecked = f.id === "estrangeiro" ? isForeigner() : val === true;
        const checked = isChecked ? " checked" : "";
        const isLocked = cpfCnpjLockedFields.has(f.id);
        const disabledAttr = checkboxesInitiallyDisabled || isLocked ? "disabled" : ""; // Aplica o disabled aqui
        return `<div class="field-wrap ${fullClass}${isLocked ? " field-wrap--locked" : ""}" id="field-wrap-${f.id}">
          <div class="checkbox-group">
            <label class="checkbox-chip${isChecked ? " checkbox-chip--selected" : ""}" for="${f.id}">
              <input type="checkbox" id="${f.id}" name="${f.id}" ${checked} ${isRequiredField(f) ? "required" : ""} ${disabledAttr}>
              <span>${fieldLabel}</span>
            </label>
          </div>
        </div>`;
      }

      // Campo normal (text, email, tel, number, etc)
      const errorId = `${f.id}-error`;
      const cepHelper = f.id === "cepCobranca"
        ? `<p id="cepCobranca-helper" class="helper cep-helper" aria-live="polite"></p>`
        : "";
      const cpfHelper = f.id === "cpf"
        ? `<p id="cpf-helper" class="helper cep-helper" aria-live="polite"></p>`
        : "";
      const isInputLocked = cpfCnpjLockedFields.has(f.id);
      const inputModeAttr = f.id === "telefone"
        ? 'inputmode="tel"'
        : f.id === "email"
          ? 'inputmode="email"'
          : (!foreigner && ((f.id === "cpf" && !isCnpjField) || f.id === "cepCobranca" || f.id === "numeroEnderecoCobranca"))
            ? 'inputmode="numeric"'
            : "";
      const autocompleteAttr = f.id === "fullName"
        ? 'autocomplete="name"'
        : f.id === "email"
          ? 'autocomplete="email"'
          : f.id === "telefone"
            ? 'autocomplete="tel"'
            : f.id === "cepCobranca"
              ? 'autocomplete="postal-code"'
              : f.id === "enderecoCobranca"
                ? 'autocomplete="street-address"'
                : 'autocomplete="off"';
      const phoneInputHtml = `<input
          type="${fieldType}"
          id="${f.id}"
          name="${f.id}"
          value="${escapeHtml(f.uppercase ? val.toUpperCase() : val)}"
          ${isRequiredField(f) ? "required" : ""}
          ${isInputLocked ? "disabled" : ""}
          ${(f.validateEmail || f.validateToken || (!foreigner && (f.validateCpf || isCnpjField || f.validateCep)) || f.validatePhone) ? `aria-describedby="${errorId}"` : ""}
          ${inputModeAttr}
          ${autocompleteAttr}
          ${f.uppercase ? 'style="text-transform: uppercase;"' : ''}>`;
      const fieldControlHtml = f.id === "telefone" && foreigner
        ? `<div class="phone-ddi-row">
            <select id="telefoneDdi" name="telefoneDdi" class="phone-ddi-select" aria-label="DDI" required>
              <option value="">DDI</option>
              ${DDI_OPTIONS.map((opt) => `<option value="${escapeHtml(opt.code)}"${formData.telefoneDdi === opt.code ? " selected" : ""}>${escapeHtml(opt.label)}</option>`).join("")}
            </select>
            ${phoneInputHtml}
          </div>`
        : phoneInputHtml;
      return `<div class="field-wrap ${fullClass}${isInputLocked ? " field-wrap--locked" : ""}" id="field-wrap-${f.id}">
        <label for="${f.id}">${fieldLabel}</label>
        ${fieldControlHtml}
        ${(f.validateEmail || f.validateToken || (!foreigner && (f.validateCpf || isCnpjField || f.validateCep)) || f.validatePhone || isNifField) ? `<span class="input-error-msg" id="${errorId}" role="alert"></span>` : ""}
        ${cepHelper}${cpfHelper}
      </div>`;
    })
    .join("");

  mountTurnstileWidget();
  loadPaymentTaxes();
  attachCountryAutocomplete();
  document.getElementById("retryTurmasBtn")?.addEventListener("click", fetchTurmasData);

  // === EVENT LISTENERS (corrigido) ===
  orderedFields.forEach((f) => {
    const fieldType = (f.id === "empresa" && formData.relacao === "GERAL") ? "text" : f.type;

    if (fieldType === "radio") {
      const group = document.getElementById(`${f.id}-group`);
      if (!group) return;
      group.querySelectorAll(`input[name="${f.id}"]`).forEach((radio) => {
        radio.addEventListener("change", () => {
          if (currentStep === 1) clearStatusIfError();
          clearRequiredEmptyState(f.id);
          const wrap = document.getElementById(`field-wrap-${f.id}`);
          if (wrap) wrap.classList.remove("invalid-group");

          if (f.id === "relacao" || f.id === "tokenRelation") {
            resetCpfCnpjLookup();
            const isTokenRegistration = radio.value === "TOKEN";
            const nextTipoPessoa = isTokenRegistration ? "Enviado corporativo" : radio.value;
            const shouldDefaultForeigner = supportsForeignerOption(nextTipoPessoa) && (formData.estrangeiro === true || currentLang !== "pt");
            formData = {
              tipoPessoa: nextTipoPessoa,
              relacao: ["VIA_TOKEN", "PARCEIRO", "TOKEN"].includes(radio.value) ? radio.value : "GERAL",
              ...(shouldDefaultForeigner ? { estrangeiro: true } : {})
            };
            turmasFromPartnerToken = null;
            updateTurmasFieldOptions();
            render();
          } else {
            formData[f.id] = radio.value;
            group.querySelectorAll(".radio-chip").forEach((chip) => {
              chip.classList.toggle("radio-chip--selected", chip.querySelector("input").checked);
            });
          }
        });
      });
      return; // só sai do radio
    }

    if (fieldType === "select" && f.multiple) {
      const group = document.getElementById(`${f.id}-group`);
      if (!group) return;
      group.querySelectorAll(`input[type="checkbox"]`).forEach((cb) => {
        cb.addEventListener("change", () => {
          if (currentStep === 1) clearStatusIfError();
          clearRequiredEmptyState(f.id);
          const wrap = document.getElementById(`field-wrap-${f.id}`);
          if (wrap) wrap.classList.remove("invalid-group");
          const checkedVals = Array.from(group.querySelectorAll("input:checked")).map(i => i.value);
          formData[f.id] = checkedVals;
          cb.closest(".checkbox-chip").classList.toggle("checkbox-chip--selected", cb.checked);
        });
      });
      return;
    }

    // Para todos os outros campos (incluindo token)
    if (f.id === "telefone" && isForeigner()) {
      const ddiEl = document.getElementById("telefoneDdi");
      ddiEl?.addEventListener("change", () => {
        formData.telefoneDdi = ddiEl.value;
        ddiEl.classList.remove("invalid", "required-empty");
        const errSpan = document.getElementById("telefone-error");
        if (errSpan && ddiEl.value) errSpan.textContent = "";
      });
    }
    const el = document.getElementById(f.id);
    if (!el) return;

    el.addEventListener(fieldType === "checkbox" ? "change" : "input", () => {
      if (currentStep === 1) clearStatusIfError();
      clearRequiredEmptyState(f.id);
      const wrap = document.getElementById(`field-wrap-${f.id}`);
      if (wrap) wrap.classList.remove("invalid-group"); // Remove o erro ao interagir
      el.classList.remove("invalid");
      let v = el.value;
      const foreigner = isForeigner();
      const isNifField = f.id === "cpf" && foreigner;
      const isCnpjField = f.id === "cpf" && formData.tipoPessoa === "PJ" && !foreigner;
      const inputMask = isNifField
        ? null
        : (f.id === "cepCobranca" && foreigner)
          ? null
          : (f.id === "telefone" && foreigner)
            ? null
            : (isCnpjField ? "cnpj" : f.mask);
      if (inputMask) {
        v = applyMask(v, inputMask);
        el.value = v;
      }
      if (f.uppercase) {
        v = v.toUpperCase();
        el.value = v; // Atualiza o valor exibido no campo
      }
      
      if (fieldType === "checkbox") {
        formData[f.id] = el.checked;
        el.closest(".checkbox-chip")?.classList.toggle("checkbox-chip--selected", el.checked);

        if (f.id === "estrangeiro") {
          resetCpfCnpjLookup();
          formData.estrangeiro = el.checked;
          if (el.checked) {
            formData.estadoCobranca = "";
          }
          render();
          return;
        }
        
        // Se estivermos na etapa de submit, atualizamos o estado do botão de submit em tempo real
        if (isCurrentStepSubmitStep()) renderButtons();
      } else if (f.id === "turmas") {
        // Atualiza a disponibilidade sem ocupar a tela com módulos.
        formData[f.id] = v;
        delete formData.listaEspera;
        formData.vagasDesejadas = "";
        updateTurmaAvailabilityMessage(v);
        render();
        return;
      } else {
        formData[f.id] = v;
      }

      if (f.id === "cepCobranca" && !foreigner) scheduleCepLookup(v);

      if (f.id === "paisCobranca" && foreigner && COUNTRY_DDI_MAP[v] && !formData.telefoneDdi) {
        formData.telefoneDdi = COUNTRY_DDI_MAP[v];
        const ddiEl = document.getElementById("telefoneDdi");
        if (ddiEl) {
          ddiEl.value = formData.telefoneDdi;
          ddiEl.classList.remove("invalid", "required-empty");
        }
      }

      // Limpa erro de e-mail em tempo real
      if (f.validateEmail) {
        const errSpan = document.getElementById(`${f.id}-error`);
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(v.trim()) && !isDisposableEmail(v.trim())) {
          el.classList.remove("invalid");
          if (errSpan) errSpan.textContent = "";
        }
      }

      if (f.validateCpf && !isCnpjField && !foreigner && isValidCpf(v)) {
        el.classList.remove("invalid");
        const errSpan = document.getElementById(`${f.id}-error`);
        if (errSpan) errSpan.textContent = "";
      }

      if (f.validatePhone) {
        if (!foreigner && isValidPhone(v)) {
          el.classList.remove("invalid");
          const errSpan = document.getElementById(`${f.id}-error`);
          if (errSpan) errSpan.textContent = "";
        } else if (foreigner && v.trim()) {
          el.classList.remove("invalid");
          const errSpan = document.getElementById(`${f.id}-error`);
          if (errSpan) errSpan.textContent = "";
        }
      }

      if (isCnpjField && !foreigner && isValidCnpj(v)) {
        el.classList.remove("invalid");
        const errSpan = document.getElementById(`${f.id}-error`);
        if (errSpan) errSpan.textContent = "";
      }

      if (f.id === "cpf" && !foreigner) {
        scheduleCpfCnpjLookup(v, isCnpjField);
      }

      if (isNifField && v.trim()) {
        el.classList.remove("invalid");
        const errSpan = document.getElementById(`${f.id}-error`);
        if (errSpan) errSpan.textContent = "";
      }

      // Limpa erro de token em tempo real
      if (f.validateToken) {
        const errSpan = document.getElementById(`${f.id}-error`);
        if (v.trim()) {
          el.classList.remove("invalid");
          if (errSpan) errSpan.textContent = "";
        }
      }
    });
  });

  document.getElementById("listaEspera")?.addEventListener("change", (event) => {
    formData.listaEspera = event.target.checked;
    if (event.target.checked && formData.tipoPessoa === "PJ") {
      formData.vagasDesejadas = "1";
    } else if (!event.target.checked) {
      formData.vagasDesejadas = "";
    }
    document.getElementById("waiting-list-card")?.classList.toggle("waiting-list-card--selected", event.target.checked);
    renderStepper();
  });

  if (isTermsStep && checkboxesInitiallyDisabled) {
    step.fields
      .filter((f) => f.type === "checkbox")
      .forEach((f) => {
        const labelEl = document.querySelector(`#field-wrap-${f.id} label.checkbox-chip`);
        if (!labelEl) return;
        const showLockedMessage = (event) => {
          const input = labelEl.querySelector("input[type='checkbox']");
          if (input?.disabled) {
            event.preventDefault();
            event.stopPropagation();
            showStatus(t("termsLockedMessage"), "error");
          }
        };
        labelEl.addEventListener("pointerdown", showLockedMessage);
        labelEl.addEventListener("click", showLockedMessage);
      });
  }

  const attachDocLinkHandler = (elementId, linkConfig, onVisit = null) => {
    const el = document.getElementById(elementId);
    if (!el || !linkConfig) return;
    el.addEventListener("click", async (event) => {
      if (onVisit) onVisit();
      if (!isMobileDevice()) return;

      event.preventDefault();
      try {
        const response = await fetch(linkConfig.url);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const downloadLink = document.createElement("a");
        downloadLink.href = blobUrl;
        downloadLink.download = linkConfig.downloadName || "documento.pdf";
        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();
        URL.revokeObjectURL(blobUrl);
        showStatus(t("termsDownloaded"), "success");
      } catch (error) {
        console.error("Erro ao baixar o PDF:", error);
      }
    });
  };

  if (isTermsStep && step.cancellationLink) {
    attachDocLinkHandler("cancellationPolicyLink", step.cancellationLink);
  }

  // Add event listener for termsLink if it exists and hasn't been visited yet
  if (isTermsStep && step.termsLink && !formData.termsLinkVisited) {
    attachDocLinkHandler("termsLink", step.termsLink, () => {
      formData.termsLinkVisited = true;
      clearStatus();
      render(); // Re-render to enable checkboxes
    });
  }
}

function renderButtons() {
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const submitBtn = document.getElementById("submitBtn");
  const steps = getRegistrationSteps();
  const step = steps[currentStep];
  const isConclusionStep = step?.id === "conclusion";
  const isSubmitStep = isCurrentStepSubmitStep();

  if (waitlistSubmitted || isConclusionStep) {
    if (prevBtn) prevBtn.style.visibility = "hidden";
    if (nextBtn) nextBtn.style.display = "none";
    if (submitBtn) submitBtn.style.display = "none";
    const simBtn = document.getElementById("simulatePaymentBtn");
    if (simBtn) simBtn.style.display = "none";
    return;
  }

  const formActions = document.querySelector(".form-actions");
  if (formActions) formActions.classList.toggle("is-first-step", currentStep === 0);
  if (prevBtn) prevBtn.style.visibility = currentStep === 0 ? "hidden" : "visible";
  if (nextBtn) {
    nextBtn.style.display = isSubmitStep ? "none" : "inline-flex";
    if (isValidatingToken) {
      nextBtn.disabled = true;
      nextBtn.innerHTML = `<span class="spinner" aria-hidden="true"></span><span class="btn-label">${t("loading")}</span>`;
    } else {
      nextBtn.disabled = false;
      nextBtn.innerHTML = `<span class="btn-label">${t("next")}</span><span class="btn-icon btn-icon-arrow" aria-hidden="true">→</span>`;
    }
  }
  
  if (submitBtn) { 
    submitBtn.style.display = isSubmitStep ? "inline-flex" : "none";
    if (isSubmittingForm) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="spinner" aria-hidden="true"></span><span class="btn-label">${t("loading")}</span>`;
    } else {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<span class="btn-label">${isDirectRegistration() ? t("submit") : t("goToIpag")}</span><svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6"></path></svg>`;
    }
    
    // Desabilita o botão se houver checkboxes obrigatórios não marcados (termos)
    const termsStep = STEPS.find((s) => s.termsLink);
    const termsAccepted = !termsStep || termsStep.fields.every(f => f.type !== "checkbox" || !f.required || formData[f.id] === true);
    submitBtn.disabled = isSubmittingForm || (isSubmitStep && (!termsAccepted || (!isDirectRegistration() && !paymentQuote)));

    const canSimulatePayment = isSubmitStep
      && !isDirectRegistration()
      && paymentSimulationEnabled
      && new URLSearchParams(window.location.search).has("debug");
    let simBtn = document.getElementById("simulatePaymentBtn");
    if (canSimulatePayment && !simBtn) {
      simBtn = document.createElement("button");
      simBtn.type = "button";
      simBtn.id = "simulatePaymentBtn";
      simBtn.className = "ghost-btn";
      simBtn.textContent = "Simular pagamento (Dev)";
      simBtn.addEventListener("click", handleSimulatedSubmit);
      submitBtn.parentNode?.insertBefore(simBtn, submitBtn);
    }
    if (simBtn) {
      simBtn.style.display = canSimulatePayment ? "inline-flex" : "none";
      simBtn.disabled = submitBtn.disabled;
    }
  }
  if (prevBtn) prevBtn.innerHTML = `<span class="btn-icon btn-icon-arrow" aria-hidden="true">←</span><span class="btn-label">${t("previous")}</span>`;
}

function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    const val = t(key);
    if (val) el.textContent = val;
  });
  updateBrandDetailsToggleLabel();
}

function render() {
  renderStepper();
  renderProgress();
  renderFields();
  renderButtons();
  applyI18n();
}

// ─── Validação ────────────────────────────────────────────────────────────────
function validateCurrentStep() {
  const step = getRegistrationSteps()[currentStep];
  if (step.isReview) return true;
  let valid = true;
  step.fields.forEach((f) => {
    const fieldType = (f.id === "empresa" && formData.relacao === "GERAL") ? "text" : f.type;

    if (fieldType === "radio") {
      const wrap = document.getElementById(`field-wrap-${f.id}`);
      const group = document.getElementById(`${f.id}-group`);
      if (!group) return;
      const checked = group.querySelector(`input[name="${f.id}"]:checked`);
      if (wrap) wrap.classList.remove("invalid-group");
      wrap?.classList.remove("required-empty-group");
      if (isRequiredField(f) && !checked) {
        if (wrap) wrap.classList.add("invalid-group");
        wrap?.classList.add("required-empty-group");
        valid = false;
      }
      return;
    }

    if (fieldType === "select" && f.multiple) {
      const wrap = document.getElementById(`field-wrap-${f.id}`);
      const group = document.getElementById(`${f.id}-group`);
      if (wrap) wrap.classList.remove("invalid-group");
      wrap?.classList.remove("required-empty-group");
      
      const isEmpty = !Array.isArray(formData[f.id]) || formData[f.id].length === 0;
      if (isRequiredField(f) && isEmpty) {
        if (wrap) wrap.classList.add("invalid-group");
        wrap?.classList.add("required-empty-group");
        valid = false;
      }
      return;
    }

    const el = document.getElementById(f.id);
    if (!el) return;
    const foreigner = isForeigner();
    const isNifField = f.id === "cpf" && foreigner;
    const isCnpjField = f.id === "cpf" && formData.tipoPessoa === "PJ" && !foreigner;
    el.classList.remove("invalid");
    el.removeAttribute("data-error");

    const wrap = document.getElementById(`field-wrap-${f.id}`);
    if (wrap) wrap.classList.remove("invalid-group"); // Limpa antes de revalidar
    wrap?.classList.remove("required-empty-group");
    el.classList.remove("required-empty");
    el.closest(".checkbox-chip")?.classList.remove("required-empty-chip");

    if (fieldType === "checkbox") {
      if (isRequiredField(f) && !el.checked) {
        if (wrap) wrap.classList.add("invalid-group"); // Aplica ao wrap para consistência visual
        el.classList.add("required-empty");
        el.closest(".checkbox-chip")?.classList.add("required-empty-chip");
        valid = false;
      }
    } else {
      const isSelectMultiple = fieldType === "select" && f.multiple;
      const isEmpty = isSelectMultiple 
        ? (!Array.isArray(formData[f.id]) || formData[f.id].length === 0)
        : !el.value.trim();

      if (isRequiredField(f) && isEmpty) {
        el.classList.add("invalid");
        el.classList.add("required-empty");
        if (f.id === "paisCobranca") {
          document.getElementById("paisCobrancaSearch")?.classList.add("invalid", "required-empty");
        }
        valid = false;
        return;
      }
    }

    if (f.validateEmail && el.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const errSpan = document.getElementById(`${f.id}-error`);
      if (!emailRegex.test(el.value.trim())) {
        el.classList.add("invalid");
        if (errSpan) errSpan.textContent = t("invalidEmail");
        valid = false;
      } else if (isDisposableEmail(el.value.trim())) {
        el.classList.add("invalid");
        if (errSpan) errSpan.textContent = t("emailBounce");
        valid = false;
      } else {
        if (errSpan) errSpan.textContent = "";
      }
    }

    if (f.validateCpf && !isCnpjField && !foreigner && el.value.trim() && !isValidCpf(el.value)) {
      el.classList.add("invalid");
      const errSpan = document.getElementById(`${f.id}-error`);
      if (errSpan) errSpan.textContent = t("invalidCpf");
      valid = false;
    }

    if (f.validatePhone && !foreigner && el.value.trim() && !isValidPhone(el.value)) {
      el.classList.add("invalid");
      const errSpan = document.getElementById(`${f.id}-error`);
      if (errSpan) errSpan.textContent = t("invalidPhone");
      valid = false;
    }

    if (f.id === "telefone" && foreigner) {
      const ddiEl = document.getElementById("telefoneDdi");
      if (ddiEl && !ddiEl.value && !el.value.trim().startsWith("+")) {
        ddiEl.classList.add("invalid", "required-empty");
        const errSpan = document.getElementById("telefone-error");
        if (errSpan) errSpan.textContent = t("requiredField");
        valid = false;
      }
    }

    if (f.validateCep && !foreigner && el.value.trim() && !/^\d{5}-?\d{3}$/.test(el.value.trim())) {
      el.classList.add("invalid");
      const errSpan = document.getElementById(`${f.id}-error`);
      if (errSpan) errSpan.textContent = t("invalidCep");
      valid = false;
    }

    if (isCnpjField && !foreigner && el.value.trim() && !isValidCnpj(el.value)) {
      el.classList.add("invalid");
      const errSpan = document.getElementById(`${f.id}-error`);
      if (errSpan) errSpan.textContent = t("invalidCnpj");
      valid = false;
    }

  });

  if (currentStep === 2 && selectedTurmaHasNoSeats() && !formData.listaEspera) {
    document.getElementById("waiting-list-card")?.classList.add("waiting-list-card--invalid");
    valid = false;
  }
  return valid;
}

// ─── Navegação ────────────────────────────────────────────────────────────────
async function goNext() {
  if (!validateCurrentStep()) {
    showStatus(currentStep === 2 && selectedTurmaHasNoSeats() ? t("waitingListRequired") : t("requiredFields"), "error");
    return;
  }

  // Validação do token via API na etapa 1.
  if (currentStep === 0 && ["PARCEIRO", "TOKEN"].includes(formData.relacao)) {
    const tokenField = document.getElementById("token");
    const errSpan = document.getElementById("token-error");
    
    showStatus(t("validatingToken"), "");
    
    isValidatingToken = true;
    renderButtons();

    try {
      const endpoint = formData.relacao === "TOKEN" ? "/api/validate-token-pj" : "/api/validate-token";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: formData.token })
      });

      const result = await response.json();

      if (!response.ok || result.data === false) {
        if (tokenField) tokenField.classList.add("invalid");
        if (errSpan) errSpan.textContent = t("invalidToken");
        showStatus(t("invalidToken"), "error");
        isValidatingToken = false;
        renderButtons();
        return;
      }

      // Se a API retornar um parceiro vinculado ao token, seleciona a empresa e trava o campo
      if (result.parceiro) {
        formData.empresa = result.parceiro;
        formData.empresaLocked = true;
      } else {
        formData.empresaLocked = false;
      }

      // Se a API retornar uma turma vinculada ao token, seleciona a turma e trava o campo
      if (result.turma) {
        const turmaOption = normalizeTurmaOption(result.turma);
        applyPartnerTurmaSelection(turmaOption);
      } else {
        turmasFromPartnerToken = null;
        delete formData.turmas;
        delete formData.turmasLocked;
        updateTurmasFieldOptions();
      }
      isValidatingToken = false;
      render();
    } catch (error) {
      showStatus(t("submitError"), "error");
      isValidatingToken = false;
      renderButtons();
      return;
    }
  }

  clearStatus();

  const termsStepIndex = STEPS.findIndex((step) => step.termsLink);
  if (currentStep === termsStepIndex && isWaitlistRegistration()) {
    await handleRegistrationSubmission(true);
    return;
  }

  if (currentStep < getRegistrationSteps().length - 1) {
    currentStep++;
    if (STEPS[currentStep]?.fields?.some((f) => f.id === "turmas")
      && (!turmasFromPartnerToken || turmasFromPartnerToken.availableSlots === null)
      && !allTurmasOptions.length
      && !isFetchingTurmas) {
      fetchTurmasData();
    }
    render();
    scrollToWizardTop();
  }
}

function goPrev() {
  if (currentStep > 0) {
    clearStatus();
    currentStep--;
    render();
    scrollToWizardTop();
  }
}

// ─── Status ───────────────────────────────────────────────────────────────────
let statusMessageTimeout;

function showStatus(messageData, type = "", isPermanent = false) {
  const wrapper = document.getElementById("statusMessageWrapper");
  const el = document.getElementById("statusMessage");
  if (!el) return;

  if (wrapper) {
    wrapper.style.display = "block";
  }

  clearTimeout(statusMessageTimeout);
  el.classList.remove('show', 'success', 'error');
  el.innerHTML = '';

  if (type) { // Adiciona a classe apenas se 'type' não for uma string vazia
    el.classList.add(type);
  }

  if (type === 'success' && typeof messageData === 'object' && messageData.title) {
    el.innerHTML = `
      <div class="status-message-content">
        <div class="status-icon-wrapper">${messageData.icon}</div>
        <div class="status-text-wrapper">
          <h3 class="status-title">${messageData.title}</h3>
          <p class="status-description">${lineBreaksToHtml(messageData.message)}</p>
        </div>
      </div>
    `;
  } else {
    // Fallback para mensagens simples (strings de erro)
    el.textContent = typeof messageData === 'string' ? messageData : (messageData.message || t("genericError"));
  }

  // Força o navegador a processar o layout para que a animação de opacidade funcione
  void el.offsetWidth;
  el.classList.add('show');
  if ((type === "error" || type === "success") && wrapper) {
    wrapper.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  if (type !== "error" && !isPermanent) {
    statusMessageTimeout = setTimeout(() => {
      el.classList.remove('show');
    }, 5000);
  }
}

function clearStatus() {
  clearTimeout(statusMessageTimeout);
  const el = document.getElementById("statusMessage");
  if (el) {
    el.classList.remove('show', 'success', 'error');
    el.innerHTML = '';
  }
}

function clearStatusIfError() {
  const el = document.getElementById("statusMessage");
  if (el?.classList.contains("error")) {
    clearStatus();
  }
}

// ─── Modal de confirmação ─────────────────────────────────────────────────────
function openConfirm(message, onConfirm) {
  pendingAction = onConfirm;
  const modal = document.getElementById("confirmModal");
  const msgEl = document.getElementById("confirmMessage");
  if (!modal || !msgEl) return;
  msgEl.textContent = message;
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
}

function closeConfirm() {
  const modal = document.getElementById("confirmModal");
  if (!modal) return;
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  pendingAction = null;
}

function resetRegistrationFlow() {
  stopPaymentStatusPolling();
  resetTurnstileWidget();
  clearStatus();
  formData = {};
  paymentQuote = null;
  currentStep = 0;
  paymentReference = "";
  waitlistSubmitted = false;
  directCompletionStatus = null;
  isSubmittingForm = false;
  isValidatingToken = false;
  turmasFromPartnerToken = null;
  if (cepLookupTimer) clearTimeout(cepLookupTimer);
  cepLookupTimer = null;
  cepLookupSequence += 1;
  resetCpfCnpjLookup();
  updateTurmasFieldOptions();
  render();
  document.getElementById("statusMessageWrapper")?.style.setProperty("display", "none");
}

// ─── Submit ───────────────────────────────────────────────────────────────────
async function handleSubmit() {
  if (isSubmittingForm) return;
  if (!validateCurrentStep()) {
    showStatus(t("requiredFields"), "error");
    return;
  }

  if (isDirectRegistration()) {
    await handleRegistrationSubmission(isWaitlistRegistration());
    return;
  }

  if (!paymentQuote) return;

  isSubmittingForm = true;
  renderButtons(); // Mostra o loader no botão de submit

  await handleSuccessfulSubmission(null);
  isSubmittingForm = false;
  renderButtons();
}

async function handleSimulatedSubmit() {
  if (!validateCurrentStep()) {
    showStatus(t("requiredFields"), "error");
    return;
  }
  if (!paymentQuote) return;

  isSubmittingForm = true;
  renderButtons();
  await handleSuccessfulSubmission(null, { simulatePayment: true });
  isSubmittingForm = false;
  renderButtons();
}

// Gera o link de pagamento no iPag para Pessoa Física ou Jurídica.
async function generatePaymentLink({ simulatePayment = false } = {}) {
  if (!turnstileToken) {
    showStatus(t("humanVerificationRequired"), "error");
    return null;
  }

  try {
    showStatus(t("generatingPayment"), "");
    const fullPhone = getFullPhone();
    const registrationPayload = { ...formData, telefone: fullPhone };
    delete registrationPayload.telefoneDdi;
    delete registrationPayload.listaEspera;
    const res = await fetch("/api/payment-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.fullName,
        businessName: formData.tipoPessoa === "PJ" ? formData.razaoSocial : "",
        cpfCnpj: formData.cpf,
        email: formData.email,
        phone: fullPhone,
        paymentMethod: formData.formaPagamento,
        expectedAmount: getPaymentAmount(),
        relacao: formData.relacao,
        tipoPessoa: formData.tipoPessoa,
        turmas: formData.turmas,
        vagasDesejadas: formData.vagasDesejadas,
        enderecoCobranca: formData.enderecoCobranca,
        numeroEnderecoCobranca: formData.numeroEnderecoCobranca,
        bairroCobranca: formData.bairroCobranca,
        complementoCobranca: formData.complementoCobranca,
        cidadeCobranca: formData.cidadeCobranca,
        estadoCobranca: formData.estadoCobranca,
        paisCobranca: formData.paisCobranca,
        cepCobranca: formData.cepCobranca,
        estrangeiro: isForeigner(),
        simulatePayment: Boolean(simulatePayment),
        registrationPayload,
        turnstileToken
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error("[IPAG ERROR RESPONSE]", res.status, data);
    }
    const paymentLink = normalizePaymentLink(data.link);
    if (!res.ok || !paymentLink) {
      resetTurnstileWidget();
      if (res.status === 409) {
        await loadPaymentTaxes();
        showStatus("O valor mudou. Confira o resumo atualizado antes de continuar.", "error");
        return null;
      }
      const upstreamStatus = Number.isInteger(data.upstreamStatus) ? ` / iPag HTTP ${data.upstreamStatus}` : "";
      const detailsMsg = data.upstreamDetails
        ? (typeof data.upstreamDetails === "object" ? JSON.stringify(data.upstreamDetails) : String(data.upstreamDetails))
        : (data.error || "");
      showStatus(`${t("paymentError")} (HTTP ${res.status}${upstreamStatus})${detailsMsg ? `: ${detailsMsg}` : ""}`, "error");
      return null;
    }
    return {
      link: paymentLink,
      simulated: Boolean(data.simulated),
      reference: data.paymentReference || data.externalCode || "",
      amount: Number(data.amount) || getPaymentAmount()
    };
  } catch {
    resetTurnstileWidget();
    showStatus(t("paymentError"), "error");
    return null;
  }
}

function resetTurnstileWidget() {
  turnstileToken = "";
  if (window.turnstile && turnstileWidgetId !== null) {
    window.turnstile.reset(turnstileWidgetId);
  }
}

function normalizePaymentLink(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(String(value || ""), window.location.origin);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function openPaymentLink(link, preOpenedWindow = null) {
  const paymentUrl = normalizePaymentLink(link);
  if (!paymentUrl) return false;

  if (preOpenedWindow && !preOpenedWindow.closed) {
    try {
      // Navega a aba já aberta sem depender de outro popup após a resposta da API.
      preOpenedWindow.location.replace(paymentUrl);
      preOpenedWindow.focus();
      return true;
    } catch {
      try {
        preOpenedWindow.close();
      } catch {
        // Usa a abertura direta abaixo como fallback.
      }
    }
  }

  const paymentWindow = window.open(paymentUrl, PAYMENT_WINDOW_NAME, "noopener,noreferrer");
  paymentWindow?.focus();
  return Boolean(paymentWindow);
}

// Injeta o botão de pagamento do iPag na mensagem de sucesso
function renderPaymentLinkButton(link, reference, amount = getPaymentAmount()) {
  const textWrapper = document.querySelector("#statusMessage .status-text-wrapper");
  if (!textWrapper || !link) return null;

  const restartBtn = textWrapper.querySelector(".status-restart-btn");

  const paymentSummary = document.createElement("div");
  paymentSummary.className = "payment-summary";
  paymentSummary.innerHTML = `
    <div class="payment-summary-label">${t("courseAmount")}</div>
    <div class="payment-summary-value">${new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(amount)}</div>
    <div class="payment-summary-note">${t("paymentSecurity")}</div>
  `;

  const hint = document.createElement("p");
  hint.className = "status-description payment-waiting-hint";
  hint.textContent = t("paymentPending");

  const payButton = document.createElement("a");
  payButton.href = link;
  payButton.target = "_blank";
  payButton.rel = "noopener noreferrer";
  payButton.className = "primary-btn";
  payButton.style.marginTop = "1rem";
  payButton.style.display = "inline-flex";
  payButton.innerHTML = `<span class="btn-label">${t("payNow")}</span><span class="btn-icon" aria-hidden="true">↗</span>`;
  payButton.addEventListener("click", (event) => {
    const opened = openPaymentLink(link);
    if (opened) event.preventDefault();
    startPaymentConfirmation(payButton, reference);
  });

  textWrapper.insertBefore(paymentSummary, restartBtn);
  textWrapper.insertBefore(hint, restartBtn);
  textWrapper.insertBefore(payButton, restartBtn);
  return payButton;
}

function updatePaymentWaitingStatus(payButton) {
  const title = document.querySelector("#statusMessage .status-title");
  const description = document.querySelector("#statusMessage .status-description");
  const hint = document.querySelector("#statusMessage .payment-waiting-hint");

  if (title) title.textContent = t("paymentAwaiting").title;
  if (description) description.innerHTML = lineBreaksToHtml(t("paymentAwaiting").message);
  if (hint) hint.textContent = t("paymentWaiting");
  if (payButton) {
    payButton.style.pointerEvents = "none";
    payButton.setAttribute("aria-disabled", "true");
    payButton.textContent = t("paymentWaiting");
  }
}

function stopPaymentStatusPolling() {
  if (paymentStatusTimer) {
    clearTimeout(paymentStatusTimer);
    paymentStatusTimer = null;
  }
}

function startPaymentStatusPolling(reference, payButton) {
  stopPaymentStatusPolling();

  const poll = async () => {
    try {
      const response = await fetch(`/api/payment-status?reference=${encodeURIComponent(reference)}`);
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.confirmed === true) {
        stopPaymentStatusPolling();
        const success = formData.tipoPessoa === "PJ"
          ? { ...t("submitSuccess"), ...t("companyPaymentSuccess") }
          : t("submitSuccess");
        showStatus(success, "success", true);
        return;
      }
    } catch {
      // Mantém a reserva aguardando e tenta novamente no próximo ciclo.
    }

    paymentStatusTimer = setTimeout(poll, 5000);
  };

  poll();
}

function startPaymentConfirmation(payButton, reference) {
  updatePaymentWaitingStatus(payButton);
  startPaymentStatusPolling(reference, payButton);
}

function showPaymentAwaitingScreen(paymentUrl, { simulated = false, reference = "", amount = 0 } = {}) {
  const wizardContent = document.getElementById("wizardContent");

  if (wizardContent) wizardContent.style.display = "none";
  showStatus(i18n[currentLang].paymentAwaiting, "success", true);

  const refreshedTextWrapper = document.querySelector("#statusMessage .status-text-wrapper");
  if (!refreshedTextWrapper) return;

  const loader = document.createElement("div");
  loader.className = "payment-awaiting-loader-wrap";
  loader.innerHTML = `
    <span class="payment-awaiting-loader" aria-hidden="true"></span>
    <span>${t("paymentWaiting")}</span>
  `;
  const restartBtn = refreshedTextWrapper.querySelector(".status-restart-btn");
  refreshedTextWrapper.insertBefore(loader, restartBtn);

  if (simulated && reference) {
    const confirmSimBtn = document.createElement("button");
    confirmSimBtn.type = "button";
    confirmSimBtn.id = "confirmSimulatedPaymentBtn";
    confirmSimBtn.className = "primary-btn payment-awaiting-link";
    confirmSimBtn.innerHTML = `<span class="btn-label">Confirmar pagamento simulado (Dev)</span>`;
    confirmSimBtn.addEventListener("click", async () => {
      confirmSimBtn.disabled = true;
      confirmSimBtn.textContent = t("loading");
      try {
        const res = await fetch("/api/dev/simulate-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentReference: reference,
            paymentMethod: formData.formaPagamento || "creditcard",
            amount
          })
        });
        if (!res.ok) throw new Error("Falha ao confirmar pagamento simulado");
        stopPaymentStatusPolling();
        const success = formData.tipoPessoa === "PJ"
          ? { ...t("submitSuccess"), ...t("companyPaymentSuccess") }
          : t("submitSuccess");
        showStatus(success, "success", true);
      } catch {
        confirmSimBtn.disabled = false;
        confirmSimBtn.innerHTML = `<span class="btn-label">Confirmar pagamento simulado (Dev)</span>`;
        showStatus("Não foi possível confirmar o pagamento simulado.", "error", true);
      }
    });
    refreshedTextWrapper.insertBefore(confirmSimBtn, restartBtn);
  } else {
    const paymentLink = document.createElement("a");
    paymentLink.href = paymentUrl;
    paymentLink.target = "_blank";
    paymentLink.rel = "noopener noreferrer";
    paymentLink.className = "primary-btn payment-awaiting-link";
    paymentLink.innerHTML = `<span class="btn-label">${t("payNow")}</span><span class="btn-icon" aria-hidden="true">↗</span>`;
    paymentLink.addEventListener("click", (event) => {
      const opened = openPaymentLink(paymentUrl);
      if (opened) event.preventDefault();
    });
    refreshedTextWrapper.insertBefore(paymentLink, restartBtn);
  }

  if (formData.tipoPessoa === "PJ") {
    const notice = document.createElement("p");
    notice.className = "payment-awaiting-legal-entity-notice";
    notice.textContent = t("legalEntityTokenNotice");
    refreshedTextWrapper.insertBefore(notice, restartBtn);
  }
}

async function handleRegistrationSubmission(isWaitlist = false) {
  isSubmittingForm = true;
  renderButtons();

  const effectiveWaitlist = Boolean(isWaitlist) && selectedTurmaHasNoSeats();
  const payload = { ...formData, telefone: getFullPhone() };
  delete payload.telefoneDdi;
  if (isDirectRegistration()) payload.cidade = formData.cidadeCobranca;
  if (effectiveWaitlist) {
    Object.assign(payload, { modulos: [], listaEspera: true });
    if (formData.tipoPessoa === "PJ") {
      payload.vagasDesejadas = "1";
    }
  } else {
    delete payload.listaEspera;
  }
  if (isDirectRegistration()) {
    delete payload.formaPagamento;
  }
  try {
    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error("Falha ao enviar inscrição");
    waitlistSubmitted = true;
    if (isDirectRegistration() || effectiveWaitlist) {
      directCompletionStatus = effectiveWaitlist ? "waitingListSuccess" : "submitSuccess";
      clearStatus();
      document.getElementById("statusMessageWrapper")?.style.setProperty("display", "none");
      currentStep = getRegistrationSteps().length - 1;
      render();
      scrollToWizardTop();
    } else {
      showStatus(i18n[currentLang].submitSuccess, "success", true);
    }
  } catch {
    showStatus(t("submitError"), "error");
  } finally {
    isSubmittingForm = false;
    renderButtons();
  }
}

// Mantém a etapa de pagamento visível na tela principal após o cadastro.
async function handleSuccessfulSubmission(paymentWindow = null, { simulatePayment = false } = {}) {
  const wizardContent = document.getElementById("wizardContent");
  const statusMessageWrapper = document.getElementById("statusMessageWrapper");

  const payment = await generatePaymentLink({ simulatePayment });
  if (!payment) {
    paymentWindow?.close();
    return;
  }

  if (wizardContent) wizardContent.style.display = "block";
  if (statusMessageWrapper) {
    statusMessageWrapper.style.display = 'block'; // Garante que o wrapper da mensagem de status esteja visível
    // A aba original pode ficar em segundo plano; não adie a navegação para um frame.
    showStatus(i18n[currentLang].paymentReady, "success", true);

    if (payment) {
      paymentReference = payment.reference;
      const payButton = renderPaymentLinkButton(payment.link, payment.reference, payment.amount);
      if (payment.simulated) {
        showPaymentAwaitingScreen(payment.link, {
          simulated: true,
          reference: payment.reference,
          amount: payment.amount
        });
        startPaymentConfirmation(payButton, payment.reference);
      } else {
        if (paymentWindow) {
          const opened = openPaymentLink(payment.link, paymentWindow);
          if (!opened) paymentWindow.close();
        }
        showPaymentAwaitingScreen(payment.link);
        startPaymentConfirmation(payButton, payment.reference);
      }
    }

    // Dispara a animação de confete
    if (window.confetti) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#007a47', '#00a15c', '#ffffff'], // Cores da marca
        disableForReducedMotion: true // Respeita usuários que preferem menos movimento
      });
    }
  }
}

// ─── Busca de Dados Externos ──────────────────────────────────────────────────
async function fetchTurmasData() {
  if (isFetchingTurmas) return;
  isFetchingTurmas = true;
  turmasLoadFailed = false;
  // Se o usuário já estiver na etapa das turmas, renderiza o estado de loading
  const turmasStep = STEPS.find(s => s.fields.some(f => f.id === 'turmas'));
  if (STEPS[currentStep] === turmasStep) renderFields();

  try {
    const response = await fetch('/api/turmas?v=' + Date.now());
    if (!response.ok || response.bodyUsed) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data?.data)) {
      throw new Error("Formato inválido de turmas.");
    }

    if (turmasStep) {
      allTurmasOptions = data.data.map(t => ({
        value: t.id || t.FG_TRAININGCLASSID,
        label: (t.id || t.FG_TRAININGCLASSID) + ' - ' + (t.name || t.NAME),
        availableSlots: Number.isFinite(Number(t.availableSlots)) ? Math.max(0, Number(t.availableSlots)) : null
      }));
      updateTurmasFieldOptions();
    }
  } catch (err) {
    turmasLoadFailed = true;
    console.error("Erro ao carregar turmas:", err);
  } finally {
    isFetchingTurmas = false;
    if (STEPS[currentStep] === turmasStep) renderFields();
  }
}

async function fetchEmpresasData() {
  isFetchingEmpresas = true;
  const empresaStep = STEPS.find((s) => s.fields.some((f) => f.id === "empresa"));
  if (STEPS[currentStep] === empresaStep) renderFields();

  try {
    const response = await fetch('/api/parceiros?v=' + Date.now());

    if (response.ok) {
      const data = await response.json();
      allEmpresaOptions = Array.isArray(data)
        ? data.map((item) => ({ value: item.id, label: item.name }))
        : [];

      const field = empresaStep?.fields.find((f) => f.id === "empresa");
      if (field) {
        field.options = allEmpresaOptions;
      }

      if (STEPS[currentStep] === empresaStep) renderFields();
    }
  } catch (err) {
    console.error("Erro ao carregar empresas:", err);
  } finally {
    isFetchingEmpresas = false;
    if (STEPS[currentStep] === empresaStep) renderFields();
  }
}

function hydratePrefillFormData(rawData, requestedStep) {
  const data = { ...rawData };

  if (data.relacao === "PF" || data.relacao === "PJ") {
    if (!data.tipoPessoa) data.tipoPessoa = data.relacao;
    data.relacao = "GERAL";
  } else if (!data.relacao && data.tipoPessoa) {
    if (data.tipoPessoa === "Enviado corporativo") data.relacao = "TOKEN";
    else if (data.tipoPessoa === "PARCEIRO") data.relacao = "PARCEIRO";
    else data.relacao = "GERAL";
  }

  if (data.paisCobranca) {
    const normalizedCountry = normalizeCountryCode(data.paisCobranca);
    if (normalizedCountry) data.paisCobranca = normalizedCountry;
  }

  if (supportsForeignerOption(data.tipoPessoa) && data.estrangeiro === undefined && data.paisCobranca && data.paisCobranca !== "BR") {
    data.estrangeiro = true;
  }

  formData = data;
  const foreigner = isForeigner();

  if (!foreigner) {
    if (formData.estadoCobranca) {
      const uf = normalizeBrazilState(formData.estadoCobranca);
      if (uf) formData.estadoCobranca = uf;
    }
    if (formData.cepCobranca) {
      formData.cepCobranca = applyMask(String(formData.cepCobranca), "cep");
    }
    if (formData.telefone) {
      formData.telefone = formatPhoneForAutofill(formData.telefone);
    }
    if (formData.cpf) {
      formData.cpf = applyMask(String(formData.cpf), formData.tipoPessoa === "PJ" ? "cnpj" : "cpf");
    }
  }

  const steps = getRegistrationSteps();
  const maxStepIndex = isDirectRegistration() ? Math.max(0, steps.length - 2) : steps.length - 1;
  const targetStep = Math.max(0, Math.min((Number(requestedStep) || 4) - 1, maxStepIndex));

  if (formData.tipoPessoa === "PJ" && targetStep >= 3 && !formData.vagasDesejadas) {
    formData.vagasDesejadas = "1";
  }

  const termsStepIndex = STEPS.findIndex((s) => !!s.termsLink);
  if (termsStepIndex !== -1 && targetStep > termsStepIndex) {
    if (formData.termsLinkVisited === undefined) formData.termsLinkVisited = true;
    for (const field of STEPS[termsStepIndex].fields) {
      if (field.type === "checkbox" && field.required && formData[field.id] === undefined) {
        formData[field.id] = true;
      }
    }
  }

  return targetStep;
}

// ─── Inicialização ────────────────────────────────────────────────────────────
async function init() {
  try {
    const response = await fetch("/api/public-config", { cache: "no-store" });
    if (response.ok) {
      const config = await response.json();
      turnstileSiteKey = String(config.turnstileSiteKey || "").trim();
      paymentSimulationEnabled = Boolean(config.paymentSimulationEnabled);
    }
  } catch (error) {
    console.error("Erro ao carregar configuração pública:", error);
  }

  const prefillCode = new URLSearchParams(window.location.search).get("prefill")?.trim();
  let prefillError = "";
  if (prefillCode) {
    try {
      const prefillRes = await fetch(`/api/prefill?code=${encodeURIComponent(prefillCode)}`, { cache: "no-store" });
      if (prefillRes.ok) {
        const prefill = await prefillRes.json();
        if (prefill.lang && i18n[prefill.lang]) {
          currentLang = prefill.lang;
          document.querySelectorAll(".lang-btn").forEach((b) => {
            b.classList.toggle("active", b.dataset.lang === currentLang);
            b.setAttribute("aria-pressed", b.dataset.lang === currentLang ? "true" : "false");
          });
        }
        if (prefill.data && typeof prefill.data === "object") {
          const targetStep = hydratePrefillFormData(prefill.data, prefill.step);
          await fetchTurmasData();
          currentStep = targetStep;
        }
      } else {
        prefillError = "Link inválido ou expirado. Preencha os dados manualmente.";
      }
    } catch {
      prefillError = "Não foi possível carregar os dados do link. Preencha os dados manualmente.";
    }
  }

  render();

  // Oculta o wrapper da mensagem de status na inicialização
  const statusMessageWrapper = document.getElementById("statusMessageWrapper");
  if (prefillError) {
    showStatus(prefillError, "error");
  } else if (statusMessageWrapper) {
    statusMessageWrapper.style.display = 'none';
  }
  fetchEmpresasData();
  if (!prefillCode) {
    fetchTurmasData();
  }

  // Navegação
  document.getElementById("nextBtn")?.addEventListener("click", goNext);
  document.getElementById("prevBtn")?.addEventListener("click", goPrev);
  document.getElementById("brandDetailsToggle")?.addEventListener("click", () => {
    document.querySelector(".brand-card")?.classList.toggle("is-expanded");
    updateBrandDetailsToggleLabel();
  });

  // Submit
  document.getElementById("leadForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (isCurrentStepSubmitStep()) {
      handleSubmit();
    } else {
      goNext();
    }
  });

  // Limpar formulário
  document.getElementById("clearFormBtn")?.addEventListener("click", () => {
    openConfirm(
      t("clearFormConfirm"),
      () => {
        resetRegistrationFlow();
        closeConfirm();
      }
    );
  });

  // Modal confirmar
  document.getElementById("confirmConfirmBtn")?.addEventListener("click", () => {
    if (pendingAction) pendingAction();
  });
  document.getElementById("confirmCancelBtn")?.addEventListener("click", closeConfirm);

  // Fechar modal clicando fora
  document.getElementById("confirmModal")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeConfirm();
  });

  // Troca de idioma
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLang = btn.dataset.lang;
      formData.estrangeiro = supportsForeignerOption() && currentLang !== "pt";
      document.querySelectorAll(".lang-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.lang === currentLang);
        b.setAttribute("aria-pressed", b.dataset.lang === currentLang ? "true" : "false");
      });
      render();
    });
  });

  // Tema claro/escuro
  document.getElementById("themeToggle")?.addEventListener("click", () => {
    const body = document.body;
    const isDark = body.dataset.theme === "dark";
    body.dataset.theme = isDark ? "light" : "dark";
    localStorage.setItem("fg_theme", body.dataset.theme);
  });

  // Restaurar tema salvo
  const savedTheme = localStorage.getItem("fg_theme");
  if (savedTheme) document.body.dataset.theme = savedTheme;

  // --- Tester Utility: Preenchimento Automático ---
  // Ativado apenas se a URL contiver o parâmetro ?debug (ex: site.com/?debug)
  if (new URLSearchParams(window.location.search).has('debug')) {
    const controlGroup = document.querySelector('.control-group');
    if (controlGroup) {
      const createFillBtn = (label, relType) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ghost-btn debug-fill-btn';
        btn.setAttribute('aria-label', `Preencher dados de teste: ${label}`);
        btn.innerHTML = `<span class="debug-fill-icon" aria-hidden="true">✦</span><span>${label}</span>`;
        btn.addEventListener('click', () => {
          const step = STEPS[currentStep];
          const isTokenRegistration = relType === "TOKEN";
          const isLegalEntity = relType === "PJ";
          formData = {
            ...formData,
            relacao: relType,
            tipoPessoa: isTokenRegistration ? "Enviado corporativo" : relType,
            vagasDesejadas: ""
          };
          delete formData.listaEspera;
          const samples = {
            relacao: relType,
            tipoPessoa: relType,
            token: isTokenRegistration ? "FULLGAUGE-6EY380IL10CCP3ZANSZZ" : "",
            fullName: isLegalEntity ? "Responsável de Teste FG" : "Usuário de Teste FG",
            razaoSocial: isLegalEntity ? "Empresa de Teste FG Ltda" : "",
            cpf: isLegalEntity ? "04.252.011/0001-10" : "956.863.230-11",
            empresa: "PAR-0002",
            segmento: "Refrigeração",
            atuacao: "Industrial",
            cidade: "Canoas",
            telefone: "(51) 98888-7777",
            email: "ian.campillay@fullgauge.com.br",
            cepCobranca: "92010-000",
            enderecoCobranca: "Rua dos Testes",
            numeroEnderecoCobranca: "100",
            bairroCobranca: "Centro",
            complementoCobranca: "Sala 2",
            cidadeCobranca: "Canoas",
            estadoCobranca: "RS",
            paisCobranca: "BR",
            vagasDesejadas: "1",
            formaPagamento: "pix",
            termImage: true,
            termCosts: true,
          };

          // Força a visita aos termos se estiver na etapa de termos para habilitar os checkboxes
          if (STEPS[currentStep]?.termsLink) formData.termsLinkVisited = true;

          step.fields.forEach(f => {
            if (samples[f.id] !== undefined) {
              formData[f.id] = samples[f.id];
            } else if (f.type === 'select' && f.options && f.options.length > 0) {
              const options = f.id === "turmas" && isLegalEntity
                ? f.options.filter((option) => typeof option === "object" && Number(option.availableSlots) > 0)
                : f.options;
              const opt = options[0];
              if (!opt) return;
              const val = (typeof opt === 'object') ? opt.value : opt;
              formData[f.id] = f.multiple ? [val] : val;
            }
          });
          render();
        });
        controlGroup.prepend(btn);
      };

      createFillBtn('Fill Individual', 'PF');
      createFillBtn('Fill Legal Entity', 'PJ');
      createFillBtn('Fill Partner', 'PARCEIRO');
      createFillBtn('Fill Token Registration', 'TOKEN');
    }
  }
}

document.addEventListener("DOMContentLoaded", init);
