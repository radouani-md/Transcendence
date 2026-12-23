export const translations = {
  en: {
    home: "Home",
    matches: "Matches",
    marketplace: "Marketplace",
    chat: "Chat",
    profile: "Profile",
    standings: "Standings",
    notifications: "Notifications",
    globalFeed: "Global Feed",
    searchPlaceholder: "Search...",
    switchLanguage: "Switch to Arabic",
    dashboard: "Dashboard",
    tickets: "Tickets",
    settings: "Settings",
    writeComment: "Write a comment...",
    commentsTitle: "Comments",
    noCommentsTitle: "No comments yet",
    noCommentsDescription: "Be the first to share your thoughts on this post!",
    deletePost: "Delete post",
    confirmDeletePost: "Are you sure you want to delete this product?",
    deletePostWarning: "This action cannot be undone.",
    cancel: "Cancel",
    delete: "Delete",
    fieldsTooLongToast: "One or more fields exceed the maximum length.",
    fieldTooLongToast: "field exceed the maximum length.",


    commentAddedToast: "Comment added successfully!",
    addCommentFailedToast: "Failed to add the comment.",
    postDeletedToast: "Post deleted successfully!",
    deletePostFailedToast: "Failed to delete the post.",

    exploreTouchline: "Explore Touchline",
    footballMatches: "Football Matches",
    exploreFixtures: "Explore fixtures and results",
    buySell: "Buy and sell football items",
    messages: "Messages",
    connectFans: "Connect with football fans",
    communityGuidelines: "Community Guidelines",
    respectFans: "Respect other fans and clubs.",
    friendlyDiscussions: "Keep discussions friendly.",
    sharePassion: "Share your passion for football.",
    footerCopyright: "© 2026 Touchline · Made for football fans",

    postPlaceholder: "What's on your mind?",
    photo: "Photo",
    video: "Video",
    sharePost: "Share Post",

    sellProduct: "Sell a Product",
    sellProductDescription: "List your football items for the community.",
    uploadProduct: "Upload Product",
    productName: "Product Name",
    productNamePlaceholder: "Enter product name...",
    productPrice: "Product Price (MAD)",
    productPricePlaceholder: "Enter product price...",
    submit: "Submit",

    marketplaceDescription: "Browse and manage products",
    allProducts: "All Products",
    myProducts: "My Products",

    newProductBadge: "NEW",
    productSeller: "By",
    buy: "Buy",
    edit: "Edit",
    currencyMAD: "MAD",
    sendMessage: "Message",

    loadProductsFailedToast: "Couldn’t load the products. Please try again.",
    productFieldsRequiredToast: "Add a product name, a price, and an image.",
    productPriceTooLongToast:
      "Use up to 7 characters for the price, including the decimal point.",
    productImageRequiredToast: "Choose an image for your product.",
    productImageTooLargeToast: "Choose an image that is 50 MB or smaller.",
    productListedToast: "Your product is now listed.",
    listProductFailedToast: "Couldn’t list your product. Please try again.",
    productPurchasedToast: "You bought this product!",
    purchaseProductFailedToast:
      "Couldn’t complete your purchase. Please try again.",
    editProduct: "Edit product",
    closeEditProduct: "Close product editor",
    productEditRequiredToast: "Change the name, price, or image before saving.",
    productUpdatedToast: "Product updated.",
    updateProductFailedToast: "Couldn’t update the product. Please try again.",
    productDeletedToast: "Product deleted.",
    deleteProductFailedToast: "Couldn’t delete the product. Please try again.",

    postFieldsRequiredToast: "Please fill in the required fields.",
    postPublishedToast: "Your post has been published.",
    postFileTooLargeToast: "This file is too large. Choose a smaller file.",
    postImageRequiredToast: "Please choose an image.",
    postVideoRequiredToast: "Please choose a video.",

    noPostsTitle: "No posts yet",
    noPostsDescription:
      "There are no posts to show right now. Check back later for updates from your favorite clubs!",
    noProductsTitle: "No products yet",
    noProductsDescription:
      "There are no products available right now. Check back later for new items!",

    adminDashboard: "Admin Dashboard",
    totalUsers: "Total Users",
    clubs: "Clubs",
    fans: "Fans",

    userManagement: "User Management",
    userManagementDescription: "Manage registered users and clubs",
    searchUsersPlaceholder: "Search users...",
    addUser: "Add User",

    user: "User",
    accountType: "Account Type",
    actions: "Actions",
    roleClub: "Club",
    roleFan: "Fan",
    roleAdmin: "Admin",
    addUserDescription: "Enter the new user’s details.",
    createUser: "Create User",
    editUser: "Edit User",
    editUserDescription: "Update the username for.",
    saveChanges: "Save Changes",

    username: "Username",
    email: "Email",
    password: "Password",
    usernamePlaceholder: "Enter a username",
    emailPlaceholder: "Enter an email address",
    passwordPlaceholder: "Enter a password",

    editUserLabel: "Edit",
    deleteUserLabel: "Delete",
    confirmDeleteUser: "Delete the account for?",

    usernameRequiredToast: "Enter a username.",
    usernameUpdatedToast: "Username updated.",
    updateUsernameFailedToast: "Couldn’t update the username.",
    userCreatedToast: "User added successfully.",
    createUserFailedToast: "Couldn’t add the user.",
    fullName: "Full name",
    fullNamePlaceholder: "Enter your full name",
    userDeletedToast: "User deleted.",
    deleteUserFailedToast: "Couldn’t delete the user.",
    logout: "Log out",
    confirmLogoutTitle: "Log out?",
    confirmLogoutDescription:
      "Are you sure you want to log out of your account?",

    // =================================
    // AUTHENTICATION
    // =================================
    auth: {
      // FE-01: shown while the session is checked.
      checkingSession: "Checking your session...",
      // FEAT-01: link on the login page.
      forgotPassword: "Forgot password?",
      // Title of the forgot password page.
      forgotPasswordTitle: "Forgot your password?",
      // Text under this title.
      forgotPasswordSubtitle: "Enter your email and we will send you a link to choose a new one.",
      // Button that asks for the link.
      sendResetLink: "Send reset link",
      // Same button while waiting.
      sending: "Sending...",
      // Confirmation, the same for every email.
      resetLinkSent: "If this email has an account, a reset link has been sent. It expires in 30 minutes.",
      // Title of the reset page.
      resetPasswordTitle: "Choose a new password",
      // Text under this title.
      resetPasswordSubtitle: "Use at least 8 characters.",
      // Label of the field.
      newPassword: "New password",
      // Button that saves the password.
      resetPasswordButton: "Save new password",
      // Same button while waiting.
      saving: "Saving...",
      // Success message.
      passwordResetSuccess: "Your password has been changed. You can now log in.",
      // Wrong, expired or used link.
      invalidResetLink: "This link is invalid or has expired.",
      // Link to ask again.
      requestNewLink: "Request a new link",
      // SEC-06: shown after a 429 answer.
      tooManyAttempts: "Too many attempts. Please try again later.",
      // Any other error.
      requestFailed: "Something went wrong. Please try again.",
      loginSubtitle: "The Ultimate Fan Hub for a Global Community",

      emailAddress: "Email Address",
      enterEmail: "Enter your email",

      password: "Password",
      enterPassword: "Enter your password",
      showPassword: "Show password",
      hidePassword: "Hide password",

      loginButton: "Log In to FanZone",
      loginSuccessMessage: "Login successful! Redirecting...",

      orContinueWith: "OR CONTINUE WITH",

      newToFanZone: "New to FanZone?",
      createAccount: "Create an Account",

      signupTitle: "Join the FanZone Squad",
      signupSubtitle: "Create your account and connect with fans worldwide.",
      profilePictureOptional: "Profile picture (optional)",
      fullName: "Full Name",
      enterfullName: "Enter your full name",
      enterUsername: "Enter your username",
      confirmPassword: "Confirm Password",
      confirmYourPassword: "Confirm your password",
      hideConfirmPassword: "Hide confirm password",
      showConfirmPassword: "Show confirm password",
      chooseRole: "Choose your role",
      fanRole: "Fan",
      clubRole: "Club",
      agreeTo: "I agree to the",
      termsOfService: "Terms of Service",
      and: "and",
      privacyPolicy: "Privacy Policy",
      createFanZoneAccount: "Create FanZone Account",
      alreadyHaveProfile: "Already have a profile?",
      logIn: "Log in",
      signupAgreeError:
        "Please agree to the Terms of Service and Privacy Policy.",
      passwordsDoNotMatch: "Passwords do not match!",
      signupFanSuccess:
        "Your Fan account has been created successfully! Redirecting you to login...",
      signupClubSuccess:
        "Your Club account has been created successfully! Redirecting you to login...",
      username: "Username",

      twoFactorTitle: "Two-Factor Authentication",
      twoFactorSubtitle: "Enter the 6-digit verification code",
      verificationCode: "Verification Code",
      enterVerificationCode: "Enter your 6-digit code",
      verifyButton: "Verify",
      backToLogin: "Back to Login",
      invalidVerificationCode: "Please enter a valid 6-digit code.",
      verificationSuccess:
        "Code submitted! Backend verification is not connected yet.",
      changeLanguage: "Change language",
      signingIn: "Signing in...",
      loginFailed: "Login failed. Please try again.",
      creatingAccount: "Creating account...",
      registrationFailed: "Registration failed. Please try again.",
    },

    navbar: {
      home: "Home",
      matches: "Matches",
      standings: "Standings",
      login: "Log In",
      signup: "Sign Up",
      menu: "Menu",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      changeLanguage: "Change language",

    },

    footer: {
      description:
        "Your game. Your community. Connect with football fans and stay close to everything happening in football.",
      explore: "Explore",
      home: "Home",
      matches: "Matches",
      standings: "Standings",
      login: "Log In",
      signup: "Sign Up",
      legal: "Legal",
      terms: "Terms & Conditions",
      privacy: "Privacy Policy",
      copyright: "All rights reserved.",
    },

    hero: {
      badge: "YOUR FOOTBALL JOURNEY STARTS HERE",
      title: "YOUR GAME.",
      subtitle: "YOUR COMMUNITY.",
      description:
        "Connect with football fans, follow the game, share your passion and be part of a global community.",
      join: "Join FanZone",
      explore: "Explore Matches",
      discover: "Discover",
      football: "Football",
      follow: "Follow",
      matches: "Matches",
      connect: "Connect",
      community: "Community",
      scroll: "Scroll",
    },

    standingsPreview: {
      badge: "The Race for Glory",
      title: "League Standings",
      description: "See who's leading the competition.",
      team: "Team",
      played: "Played",
      won: "Won",
      points: "Points",
      viewFull: "View Full Standings",
    },

    featuredMatches: {
      badge: "Stay in the Game",
      title: "Featured Matches",
      description: "Don't miss the biggest matchups in football.",
      upcoming: "Upcoming",
      upcomingMatch: "Upcoming match",
      timeTBA: "Time TBA",
      vs: "VS",
    },

    standingsPage: {
      badge: "FanZone competitions",
      title: "League Standings",
      description:
        "Follow your favorite clubs, track their performance, and discover who's leading the competition.",
      chooseCompetition: "Choose a competition",
      chooseDescription: "Select a competition to explore its standings.",
      premierLeague: "Premier League",
      laLiga: "La Liga",
      championsLeague: "Champions League",
      premierDescription: "England's top-flight football competition",
      laLigaDescription: "Spain's top-flight football competition",
      championsDescription: "Europe's premier club football competition",
      season: "2026/27 Season",
      currentStage: "Current stage",
      matchweek: "Matchweek",
      teamsDisplayed: "Teams displayed",
      currentLeader: "Current leader",
      leaderPoints: "Leader's points",
      leagueTable: "League table",
      performance: "Club performance and rankings",
      clubs: "clubs",
      played: "Played",
      won: "Won",
      drawn: "Drawn",
      lost: "Lost",
      goalsFor: "Goals For",
      goalsAgainst: "Goals Against",
      goalDifference: "Goal Difference",
      points: "Points",
      firstPlace: "1st place",
      positions24: "Positions 2–4",
      positions56: "Positions 5–6",
      otherPositions: "Other positions",
      team: "Club",
    },
  },

  ar: {
    home: "الرئيسية",
    matches: "المباريات",
    marketplace: "المتجر",
    chat: "الدردشة",
    profile: "الملف الشخصي",
    notifications: "الإشعارات",
    globalFeed: "آخر المنشورات",
    searchPlaceholder: "بحث...",
    switchLanguage: "التبديل إلى الإنجليزية",
    dashboard: "لوحة التحكم",
    tickets: "التذاكر",
    settings: "الإعدادات",
    writeComment: "اكتب تعليقًا...",
    commentsTitle: "التعليقات",
    deletePost: "حذف المنشور",
    confirmDeletePost: "هل أنت متأكد أنك تريد حذف هذا المنتج؟",
    deletePostWarning: "لا يمكن التراجع عن هذا الإجراء.",
    cancel: "إلغاء",
    delete: "حذف",

    postFieldsRequiredToast: "يرجى ملء الحقول المطلوبة.",
    postPublishedToast: "تم نشر منشورك.",
    postFileTooLargeToast: "حجم الملف كبير جدًا. اختر ملفًا أصغر.",
    postImageRequiredToast: "يرجى اختيار صورة.",
    postVideoRequiredToast: "يرجى اختيار مقطع فيديو.",
    fieldsTooLongToast: "حقل واحد أو أكثر يتجاوز الحد الأقصى المسموح به.",
    fieldTooLongToast: "الحقل يتجاوز الحد الأقصى المسموح به.",


    commentAddedToast: "تمت إضافة التعليق بنجاح!",
    addCommentFailedToast: "تعذّرت إضافة التعليق.",
    noCommentsTitle: "لا توجد تعليقات بعد",
    noCommentsDescription: "كن أول من يشارك رأيه في هذا المنشور!",
    postDeletedToast: "تم حذف المنشور بنجاح!",
    deletePostFailedToast: "تعذّر حذف المنشور.",

    exploreTouchline: "اكتشف Touchline",
    footballMatches: "مباريات كرة القدم",
    exploreFixtures: "اكتشف المباريات والنتائج",
    buySell: "بيع وشراء منتجات كرة القدم",
    messages: "الرسائل",
    connectFans: "تواصل مع عشاق كرة القدم",
    communityGuidelines: "إرشادات المجتمع",
    respectFans: "احترم المشجعين والأندية الأخرى.",
    friendlyDiscussions: "حافظ على نقاشات ودية.",
    sharePassion: "شارك شغفك بكرة القدم.",
    footerCopyright: "© 2026 Touchline · صُمّم لعشّاق كرة القدم",

    postPlaceholder: "بمَ تفكّر؟",
    photo: "صورة",
    video: "فيديو",
    sharePost: "نشر",

    sellProduct: "عرض منتج للبيع",
    sellProductDescription: "اعرض مستلزمات كرة القدم للبيع داخل المجتمع.",
    uploadProduct: "رفع المنتج",
    productName: "اسم المنتج",
    productNamePlaceholder: "أدخل اسم المنتج...",
    productPrice: "سعر المنتج (بالدرهم المغربي)",
    productPricePlaceholder: "أدخل سعر المنتج...",
    submit: "إرسال",

    marketplaceDescription: "تصفّح المنتجات وأدرها",
    allProducts: "جميع المنتجات",
    myProducts: "منتجاتي",

    newProductBadge: "جديد",
    productSeller: "البائع",
    buy: "شراء",
    edit: "تعديل",
    currencyMAD: "دم",
    sendMessage: "مراسلة",
    standings: "الترتيب",

    loadProductsFailedToast: "تعذّر تحميل المنتجات. حاول مرة أخرى.",
    productFieldsRequiredToast: "أضف اسم المنتج وسعره وصورته.",
    productPriceTooLongToast:
      "أدخل السعر في 7 خانات على الأكثر، بما فيها الفاصلة العشرية.",
    productImageRequiredToast: "اختر صورة للمنتج.",
    productImageTooLargeToast: "اختر صورة بحجم 50 ميغابايت أو أقل.",
    productListedToast: "تم عرض منتجك للبيع.",
    listProductFailedToast: "تعذّر عرض منتجك للبيع. حاول مرة أخرى.",
    productPurchasedToast: "تم شراء المنتج بنجاح!",
    purchaseProductFailedToast: "تعذّر إتمام عملية الشراء. حاول مرة أخرى.",
    editProduct: "تعديل المنتج",
    closeEditProduct: "إغلاق نافذة تعديل المنتج",
    productEditRequiredToast: "عدّل اسم المنتج أو سعره أو صورته قبل الحفظ.",
    productUpdatedToast: "تم تحديث المنتج.",
    updateProductFailedToast: "تعذّر تحديث المنتج. حاول مرة أخرى.",
    productDeletedToast: "تم حذف المنتج.",
    deleteProductFailedToast: "تعذّر حذف المنتج. حاول مرة أخرى.",

    noPostsTitle: "لا توجد منشورات بعد",
    noPostsDescription:
      "لا توجد منشورات لعرضها حاليًا. عُد لاحقًا للاطّلاع على آخر أخبار أنديتك المفضّلة!",
    noProductsTitle: "لا توجد منتجات بعد",
    noProductsDescription:
      "لا توجد منتجات متاحة حاليًا. عُد لاحقًا للاطّلاع على المنتجات الجديدة!",

    adminDashboard: "لوحة تحكم المشرف",
    totalUsers: "إجمالي المستخدمين",
    clubs: "الأندية",
    fans: "المشجعون",

    userManagement: "إدارة المستخدمين",
    userManagementDescription: "إدارة حسابات المستخدمين والأندية المسجّلة",
    searchUsersPlaceholder: "ابحث عن مستخدم...",
    addUser: "إضافة مستخدم",

    user: "المستخدم",
    accountType: "نوع الحساب",
    actions: "الإجراءات",
    roleClub: "نادٍ",
    roleFan: "مشجّع",
    roleAdmin: "مشرف",
    addUserDescription: "أدخل بيانات المستخدم الجديد",
    createUser: "إنشاء مستخدم",
    editUser: "تعديل المستخدم",
    editUserDescription: "غيّر اسم المستخدم لحساب",
    saveChanges: "حفظ التغييرات",

    username: "اسم المستخدم",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    usernamePlaceholder: "أدخل اسم المستخدم",
    emailPlaceholder: "أدخل عنوان البريد الإلكتروني",
    fullNamePlaceholder: "أدخل اسمك الكامل",
    fullName: "الاسم الكامل",

    passwordPlaceholder: "أدخل كلمة المرور",

    editUserLabel: "تعديل حساب",
    deleteUserLabel: "حذف حساب",
    confirmDeleteUser: "هل تريد حذف حساب؟",

    usernameRequiredToast: "أدخل اسم المستخدم.",
    usernameUpdatedToast: "تم تحديث اسم المستخدم.",
    updateUsernameFailedToast: "تعذّر تحديث اسم المستخدم.",
    userCreatedToast: "تمت إضافة المستخدم بنجاح.",
    createUserFailedToast: "تعذّرت إضافة المستخدم.",
    userDeletedToast: "تم حذف المستخدم.",
    deleteUserFailedToast: "تعذّر حذف المستخدم.",
    logout: "تسجيل الخروج",
    confirmLogoutTitle: "تسجيل الخروج؟",
    confirmLogoutDescription: "هل أنت متأكد من رغبتك في تسجيل الخروج من حسابك؟",
    

    // =================================
    // AUTHENTICATION
    // =================================
    auth: {
      // FE-01: shown while the session is checked.
      checkingSession: "جارٍ التحقق من جلستك...",
      // FEAT-01: link on the login page.
      forgotPassword: "هل نسيت كلمة المرور؟",
      // Title of the forgot password page.
      forgotPasswordTitle: "هل نسيت كلمة المرور؟",
      // Text under this title.
      forgotPasswordSubtitle: "أدخل بريدك الإلكتروني وسنرسل لك رابطًا لاختيار كلمة مرور جديدة.",
      // Button that asks for the link.
      sendResetLink: "إرسال الرابط",
      // Same button while waiting.
      sending: "جارٍ الإرسال...",
      // Confirmation, the same for every email.
      resetLinkSent: "إذا كان لهذا البريد حساب، فقد تم إرسال الرابط. تنتهي صلاحيته خلال 30 دقيقة.",
      // Title of the reset page.
      resetPasswordTitle: "اختر كلمة مرور جديدة",
      // Text under this title.
      resetPasswordSubtitle: "استخدم 8 أحرف على الأقل.",
      // Label of the field.
      newPassword: "كلمة المرور الجديدة",
      // Button that saves the password.
      resetPasswordButton: "حفظ كلمة المرور",
      // Same button while waiting.
      saving: "جارٍ الحفظ...",
      // Success message.
      passwordResetSuccess: "تم تغيير كلمة المرور. يمكنك تسجيل الدخول الآن.",
      // Wrong, expired or used link.
      invalidResetLink: "هذا الرابط غير صالح أو انتهت صلاحيته.",
      // Link to ask again.
      requestNewLink: "طلب رابط جديد",
      // SEC-06: shown after a 429 answer.
      tooManyAttempts: "محاولات كثيرة جدًا. يرجى المحاولة لاحقًا.",
      // Any other error.
      requestFailed: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
      loginSubtitle: "وجهتك المثالية لعشاق كرة القدم حول العالم",

      emailAddress: "البريد الإلكتروني",
      enterEmail: "أدخل بريدك الإلكتروني",

      password: "كلمة المرور",
      enterPassword: "أدخل كلمة المرور",
      showPassword: "إظهار كلمة المرور",
      hidePassword: "إخفاء كلمة المرور",

      loginButton: "تسجيل الدخول إلى FanZone",
      loginSuccessMessage: "تم تسجيل الدخول بنجاح! جارٍ تحويلك...",

      orContinueWith: "أو تابع باستخدام",

      newToFanZone: "جديد في FanZone؟",
      createAccount: "إنشاء حساب",

      signupTitle: "انضم إلى مجتمع FanZone",
      signupSubtitle: "أنشئ حسابك وتواصل مع مشجعي كرة القدم حول العالم.",
      profilePictureOptional: "الصورة الشخصية (اختياري)",
      fullName: "الاسم الكامل",
      enterfullName: "أدخل اسمك الكامل",
      enterUsername: "أدخل اسم المستخدم",
      confirmPassword: "تأكيد كلمة المرور",
      confirmYourPassword: "أعد إدخال كلمة المرور",
      hideConfirmPassword: "إخفاء كلمة المرور المؤكدة",
      showConfirmPassword: "إظهار كلمة المرور المؤكدة",
      chooseRole: "اختر نوع حسابك",
      fanRole: "مشجع",
      clubRole: "نادي",
      agreeTo: "أوافق على",
      termsOfService: "شروط الخدمة",
      and: "و",
      privacyPolicy: "سياسة الخصوصية",
      createFanZoneAccount: "إنشاء حساب FanZone",
      alreadyHaveProfile: "لديك حساب بالفعل؟",
      logIn: "تسجيل الدخول",
      signupAgreeError: "يرجى الموافقة على شروط الخدمة وسياسة الخصوصية.",
      passwordsDoNotMatch: "كلمتا المرور غير متطابقتين!",
      signupFanSuccess:
        "تم إنشاء حساب المشجع بنجاح! سيتم توجيهك إلى صفحة تسجيل الدخول...",
      signupClubSuccess:
        "تم إنشاء حساب النادي بنجاح! سيتم توجيهك إلى صفحة تسجيل الدخول...",
      username: "اسم المستخدم",

      twoFactorTitle: "المصادقة الثنائية",
      twoFactorSubtitle: "أدخل رمز التحقق المكون من 6 أرقام",
      verificationCode: "رمز التحقق",
      enterVerificationCode: "أدخل رمز التحقق المكون من 6 أرقام",
      verifyButton: "تحقق",
      backToLogin: "العودة إلى تسجيل الدخول",
      invalidVerificationCode: "يرجى إدخال رمز تحقق صحيح مكون من 6 أرقام.",
      verificationSuccess: "تم إرسال الرمز! لم يتم ربط التحقق بالخادم بعد.",
      changeLanguage: "تغيير اللغة",
      signingIn: "جارٍ تسجيل الدخول...",
      loginFailed: "فشل تسجيل الدخول. يُرجى المحاولة مرة أخرى.",
      creatingAccount: "جارٍ إنشاء الحساب...",
      registrationFailed: "فشل إنشاء الحساب. يرجى المحاولة مرة أخرى.",
    },

    navbar: {
      home: "الرئيسية",
      matches: "المباريات",
      standings: "الترتيب",
      login: "تسجيل الدخول",
      signup: "إنشاء حساب",
      menu: "القائمة",
      openMenu: "فتح القائمة",
      closeMenu: "إغلاق القائمة",
      changeLanguage: "تغيير اللغة",
    },

    footer: {
      description:
        "لعبتك. مجتمعك. تواصل مع عشاق كرة القدم وابقَ على اطلاع بكل ما يحدث في عالم كرة القدم.",
      explore: "استكشف",
      home: "الرئيسية",
      matches: "المباريات",
      standings: "الترتيب",
      login: "تسجيل الدخول",
      signup: "إنشاء حساب",
      legal: "قانوني",
      terms: "الشروط والأحكام",
      privacy: "سياسة الخصوصية",
      copyright: "جميع الحقوق محفوظة.",
    },

    hero: {
      badge: "رحلتك في عالم كرة القدم تبدأ من هنا",
      title: "لعبتك.",
      subtitle: "مجتمعك.",
      description:
        "تواصل مع عشاق كرة القدم، تابع المباريات، شارك شغفك وكن جزءًا من مجتمع عالمي.",
      join: "انضم إلى FanZone",
      explore: "استكشف المباريات",
      discover: "اكتشف",
      football: "كرة القدم",
      follow: "تابع",
      matches: "المباريات",
      connect: "تواصل",
      community: "المجتمع",
      scroll: "مرر للأسفل",
    },

    standingsPreview: {
      badge: "السباق نحو المجد",
      title: "ترتيب الدوري",
      description: "اكتشف الفرق المتصدرة للمنافسة.",
      team: "الفريق",
      played: "لُعبت",
      won: "فاز",
      points: "النقاط",
      viewFull: "عرض الترتيب الكامل",
    },

    featuredMatches: {
      badge: "ابقَ في قلب الحدث",
      title: "المباريات المميزة",
      description: "لا تفوّت أقوى المواجهات في كرة القدم.",
      upcoming: "قريباً",
      upcomingMatch: "مباراة قادمة",
      timeTBA: "سيتم تحديد الوقت",
      vs: "ضد",
    },

    standingsPage: {
      badge: "بطولات FanZone",
      title: "ترتيب الدوريات",
      description:
        "تابع أنديتك المفضلة، وراقب أداءها، واكتشف من يتصدر المنافسة.",
      chooseCompetition: "اختر البطولة",
      chooseDescription: "اختر بطولة لاستكشاف ترتيب فرقها.",
      premierLeague: "الدوري الإنجليزي الممتاز",
      laLiga: "الدوري الإسباني",
      championsLeague: "دوري أبطال أوروبا",
      premierDescription: "أعلى مسابقة لكرة القدم في إنجلترا",
      laLigaDescription: "أعلى مسابقة لكرة القدم في إسبانيا",
      championsDescription: "أبرز بطولة للأندية في أوروبا",
      season: "موسم 2026/27",
      currentStage: "المرحلة الحالية",
      matchweek: "الجولة",
      teamsDisplayed: "عدد الفرق المعروضة",
      currentLeader: "المتصدر الحالي",
      leaderPoints: "نقاط المتصدر",
      leagueTable: "جدول الترتيب",
      performance: "أداء الأندية وترتيبها",
      clubs: "أندية",
      played: "لعب",
      won: "فاز",
      drawn: "تعادل",
      lost: "خسر",
      goalsFor: "الأهداف المسجلة",
      goalsAgainst: "الأهداف المستقبلة",
      goalDifference: "فارق الأهداف",
      points: "النقاط",
      firstPlace: "المركز الأول",
      positions24: "المراكز 2–4",
      positions56: "المراكز 5–6",
      otherPositions: "المراكز الأخرى",
      team: "النادي",
    },
  },
  fr: {
    home: "Accueil",
    matches: "Matchs",
    marketplace: "Boutique",
    chat: "Discussion",
    profile: "Profil",
    notifications: "Notifications",
    globalFeed: "Fil d’actualité",
    searchPlaceholder: "Rechercher...",
    switchLanguage: "Changer de langue",
    dashboard: "Tableau de bord",
    tickets: "Billets",
    settings: "Paramètres",
    writeComment: "Écrire un commentaire...",
    commentsTitle: "Commentaires",
    deletePost: "Supprimer la publication",
    confirmDeletePost: "Voulez-vous vraiment supprimer cette publication ?",
    deletePostWarning: "Cette action est irréversible.",
    cancel: "Annuler",
    delete: "Supprimer",
    noCommentsTitle: "Aucun commentaire pour le moment",
    noCommentsDescription:
      "Soyez le premier à donner votre avis sur cette publication !",
    commentAddedToast: "Commentaire ajouté avec succès !",
    addCommentFailedToast: "Impossible d’ajouter le commentaire.",
    postDeletedToast: "Publication supprimée avec succès !",
    deletePostFailedToast: "Impossible de supprimer la publication.",
    fieldsTooLongToast: "Un ou plusieurs champs dépassent la longueur maximale autorisée.",
    fieldTooLongToast: "champ dépassent la longueur maximale autorisée.",

    exploreTouchline: "Découvrir Touchline",
    footballMatches: "Matchs de football",
    exploreFixtures: "Découvrez le calendrier et les résultats",
    buySell: "Achetez et vendez des articles de football",
    messages: "Messages",
    connectFans: "Échangez avec les passionnés de football",
    communityGuidelines: "Règles de la communauté",
    respectFans: "Respectez les autres supporters et les clubs.",
    friendlyDiscussions: "Gardez des discussions amicales.",
    sharePassion: "Partagez votre passion pour le football.",
    footerCopyright: "© 2026 Touchline · Conçu pour les passionnés de football",

    postPlaceholder: "À quoi pensez-vous ?",
    photo: "Photo",
    video: "Vidéo",
    sharePost: "Publier",

    sellProduct: "Vendre un produit",
    sellProductDescription:
      "Proposez vos articles de football à la communauté.",
    uploadProduct: "Ajouter une image",
    productName: "Nom du produit",
    fullNamePlaceholder: "Saisissez votre nom complet",
    productNamePlaceholder: "Saisissez le nom du produit...",
    productPrice: "Prix du produit (MAD)",
    productPricePlaceholder: "Saisissez le prix du produit...",
    submit: "Valider",

    marketplaceDescription: "Parcourez et gérez les produits",
    allProducts: "Tous les produits",
    myProducts: "Mes produits",

    newProductBadge: "NOUVEAU",
    productSeller: "Par",
    buy: "Acheter",
    edit: "Modifier",
    currencyMAD: "MAD",
    sendMessage: "Contacter",

    loadProductsFailedToast:
      "Impossible de charger les produits. Veuillez réessayer.",
    productFieldsRequiredToast: "Ajoutez un nom, un prix et une image.",
    productPriceTooLongToast:
      "Le prix ne doit pas dépasser 7 caractères, séparateur décimal compris.",
    productImageRequiredToast: "Choisissez une image pour votre produit.",
    productImageTooLargeToast: "Choisissez une image de 50 Mo maximum.",
    productListedToast: "Votre produit est maintenant en vente.",
    listProductFailedToast:
      "Impossible de publier votre produit. Veuillez réessayer.",
    productPurchasedToast: "Produit acheté avec succès !",
    purchaseProductFailedToast:
      "Impossible de finaliser votre achat. Veuillez réessayer.",
    editProduct: "Modifier le produit",
    closeEditProduct: "Fermer la fenêtre de modification",
    productEditRequiredToast:
      "Modifiez le nom, le prix ou l’image avant d’enregistrer.",
    productUpdatedToast: "Produit mis à jour avec succès.",
    updateProductFailedToast:
      "Impossible de modifier le produit. Veuillez réessayer.",
    productDeletedToast: "Produit supprimé avec succès.",
    deleteProductFailedToast:
      "Impossible de supprimer le produit. Veuillez réessayer.",

    postFieldsRequiredToast: "Veuillez remplir les champs obligatoires.",
    postPublishedToast: "Votre publication a été publiée avec succès.",
    postFileTooLargeToast:
      "Ce fichier est trop volumineux. Choisissez un fichier plus petit.",
    postImageRequiredToast: "Veuillez choisir une image.",
    postVideoRequiredToast: "Veuillez choisir une vidéo.",

    noPostsTitle: "Aucune publication pour le moment",
    noPostsDescription:
      "Aucune publication disponible pour le moment. Revenez plus tard pour découvrir les actualités de vos clubs préférés !",
    noProductsTitle: "Aucun produit pour le moment",
    noProductsDescription:
      "Aucun produit disponible pour le moment. Revenez plus tard pour découvrir les nouveautés !",

    adminDashboard: "Tableau de bord administrateur",
    totalUsers: "Nombre total d’utilisateurs",
    clubs: "Clubs",
    fans: "Supporters",

    userManagement: "Gestion des utilisateurs",
    userManagementDescription: "Gérez les utilisateurs et les clubs inscrits",
    searchUsersPlaceholder: "Rechercher un utilisateur...",
    addUser: "Ajouter un utilisateur",

    user: "Utilisateur",
    accountType: "Type de compte",
    actions: "Actions",
    roleClub: "Club",
    roleFan: "Supporter",
    roleAdmin: "Administrateur",
    addUserDescription: "Saisissez les informations du nouvel utilisateur.",
    createUser: "Créer un utilisateur",
    editUser: "Modifier l’utilisateur",
    editUserDescription: "Modifiez le nom d’utilisateur.",
    saveChanges: "Enregistrer les modifications",

    username: "Nom d’utilisateur",
    email: "Adresse e-mail",
    password: "Mot de passe",
    usernamePlaceholder: "Saisissez un nom d’utilisateur",
    emailPlaceholder: "Saisissez une adresse e-mail",
    passwordPlaceholder: "Saisissez un mot de passe",
    enterfullName: "Saisissez votre nom complet",
    fullName: "Nom complet",

    editUserLabel: "Modifier",
    deleteUserLabel: "Supprimer",
    confirmDeleteUser: "Voulez-vous vraiment supprimer ce compte ?",

    usernameRequiredToast: "Veuillez saisir un nom d’utilisateur.",
    usernameUpdatedToast: "Nom d’utilisateur mis à jour avec succès.",
    updateUsernameFailedToast: "Impossible de modifier le nom d’utilisateur.",
    userCreatedToast: "Utilisateur ajouté avec succès.",
    createUserFailedToast: "Impossible d’ajouter l’utilisateur.",
    userDeletedToast: "Utilisateur supprimé avec succès.",
    deleteUserFailedToast: "Impossible de supprimer l’utilisateur.",

    logout: "Se déconnecter",
    confirmLogoutTitle: "Se déconnecter ?",
    confirmLogoutDescription:
      "Voulez-vous vraiment vous déconnecter de votre compte ?",
    standings: "Classement",

    //auth

    auth: {
      // FE-01: shown while the session is checked.
      checkingSession: "Vérification de votre session...",
      // FEAT-01: link on the login page.
      forgotPassword: "Mot de passe oublié ?",
      // Title of the forgot password page.
      forgotPasswordTitle: "Mot de passe oublié ?",
      // Text under this title.
      forgotPasswordSubtitle: "Saisissez votre e-mail et nous vous enverrons un lien pour en choisir un nouveau.",
      // Button that asks for the link.
      sendResetLink: "Envoyer le lien",
      // Same button while waiting.
      sending: "Envoi en cours...",
      // Confirmation, the same for every email.
      resetLinkSent: "Si un compte existe pour cet e-mail, un lien a été envoyé. Il expire dans 30 minutes.",
      // Title of the reset page.
      resetPasswordTitle: "Choisissez un nouveau mot de passe",
      // Text under this title.
      resetPasswordSubtitle: "Utilisez au moins 8 caractères.",
      // Label of the field.
      newPassword: "Nouveau mot de passe",
      // Button that saves the password.
      resetPasswordButton: "Enregistrer le mot de passe",
      // Same button while waiting.
      saving: "Enregistrement...",
      // Success message.
      passwordResetSuccess: "Votre mot de passe a été modifié. Vous pouvez vous connecter.",
      // Wrong, expired or used link.
      invalidResetLink: "Ce lien est invalide ou a expiré.",
      // Link to ask again.
      requestNewLink: "Demander un nouveau lien",
      // SEC-06: shown after a 429 answer.
      tooManyAttempts: "Trop de tentatives. Veuillez réessayer plus tard.",
      // Any other error.
      requestFailed: "Une erreur est survenue. Veuillez réessayer.",
      loginSubtitle:
        "Le meilleur espace pour les passionnés de football du monde entier",

      emailAddress: "Adresse e-mail",
      enterEmail: "Saisissez votre adresse e-mail",

      password: "Mot de passe",
      enterPassword: "Saisissez votre mot de passe",
      showPassword: "Afficher le mot de passe",
      hidePassword: "Masquer le mot de passe",

      loginButton: "Se connecter à FanZone",
      loginSuccessMessage: "Connexion réussie ! Redirection en cours...",

      orContinueWith: "OU CONTINUER AVEC",

      newToFanZone: "Nouveau sur FanZone ?",
      createAccount: "Créer un compte",

      signupTitle: "Rejoignez la communauté FanZone",
      signupSubtitle:
        "Créez votre compte et échangez avec des supporters du monde entier.",
      profilePictureOptional: "Photo de profil (facultative)",
      fullName: "Nom complet",
      enterfullName: "Saisissez votre nom complet",
      enterUsername: "Saisissez votre nom d'utilisateur",
      confirmPassword: "Confirmer le mot de passe",
      confirmYourPassword: "Confirmez votre mot de passe",
      hideConfirmPassword: "Masquer le mot de passe de confirmation",
      showConfirmPassword: "Afficher le mot de passe de confirmation",
      chooseRole: "Choisissez votre rôle",
      fanRole: "Supporter",
      clubRole: "Club",
      agreeTo: "J'accepte les",
      termsOfService: "Conditions d'utilisation",
      and: "et",
      privacyPolicy: "Politique de confidentialité",
      createFanZoneAccount: "Créer un compte FanZone",
      creatingAccount: "Création du compte...",
      alreadyHaveProfile: "Vous avez déjà un compte ?",
      logIn: "Se connecter",
      signupAgreeError:
        "Veuillez accepter les conditions d'utilisation et la politique de confidentialité.",
      passwordsDoNotMatch: "Les mots de passe ne correspondent pas !",
      signupFanSuccess:
        "Votre compte supporter a été créé avec succès ! Redirection vers la connexion...",
      signupClubSuccess:
        "Votre compte club a été créé avec succès ! Redirection vers la connexion...",
      username: "Nom d'utilisateur",

      registrationFailed: "Échec de l'inscription. Veuillez réessayer.",
      connectionError:
        "Impossible de se connecter au serveur. Veuillez réessayer.",

      twoFactorTitle: "Authentification à deux facteurs",
      twoFactorSubtitle: "Saisissez le code de vérification à 6 chiffres",
      verificationCode: "Code de vérification",
      enterVerificationCode: "Saisissez votre code à 6 chiffres",
      verifyButton: "Vérifier",
      backToLogin: "Retour à la connexion",
      invalidVerificationCode:
        "Veuillez saisir un code de vérification valide à 6 chiffres.",
      verificationSuccess:
        "Code envoyé ! La vérification par le serveur n'est pas encore connectée.",
      changeLanguage: "Changer de langue",
      signingIn: "Connexion en cours...",
      loginFailed: "Échec de la connexion. Veuillez réessayer.",
    },
    navbar: {
      home: "Accueil",
      matches: "Matchs",
      standings: "Classement",
      login: "Connexion",
      signup: "S'inscrire",
      menu: "Menu",
      openMenu: "Ouvrir le menu",
      closeMenu: "Fermer le menu",
      changeLanguage: "Changer de langue",
    },

    footer: {
      description:
        "Votre destination incontournable pour les actualités du football, les matchs, les classements et tout ce qui se passe dans le monde du football.",
      explore: "Explorer",
      home: "Accueil",
      matches: "Matchs",
      standings: "Classement",
      login: "Connexion",
      signup: "S'inscrire",
      legal: "Informations légales",
      terms: "Conditions d'utilisation",
      privacy: "Politique de confidentialité",
      copyright: "Tous droits réservés.",
    },

    hero: {
      badge: "BIENVENUE SUR FANZONE",
      title: "VIVEZ LE",
      subtitle: "FOOTBALL.",
      description:
        "Votre destination football incontournable. Découvrez les matchs, suivez vos équipes préférées, consultez les classements et échangez avec les passionnés de football.",
      join: "Rejoindre FanZone",
      explore: "Explorer les matchs",
      discover: "Découvrez",
      football: "LE FOOTBALL",
      follow: "Suivez",
      matches: "LES MATCHS",
      connect: "Connectez-vous",
      community: "À LA COMMUNAUTÉ",
      scroll: "DÉFILER POUR EXPLORER",
    },

    standingsPreview: {
      badge: "CLASSEMENT DU CHAMPIONNAT",
      title: "Les meilleures équipes",
      description:
        "Consultez le classement du championnat et les équipes les plus performantes.",
      team: "Équipe",
      played: "Joués",
      won: "Gagnés",
      points: "Points",
      viewFull: "Voir le classement complet",
    },

    featuredMatches: {
      badge: "PROCHAINS MATCHS",
      title: "Matchs à la une",
      description:
        "Restez informé des prochains matchs de football les plus passionnants.",
      upcoming: "À venir",
      vs: "CONTRE",
      upcomingMatch: "Match à venir",
      timeTBA: "Date et heure à confirmer",
    },

    standingsPage: {
      badge: "CLASSEMENT DES CHAMPIONNATS",
      title: "Classements",
      description:
        "Suivez vos équipes préférées et découvrez les derniers classements et statistiques des championnats.",
      chooseCompetition: "Choisir un championnat",
      chooseDescription:
        "Sélectionnez un championnat pour consulter son classement.",
      premierLeague: "Premier League",
      laLiga: "La Liga",
      championsLeague: "Ligue des champions",
      premierDescription: "Le championnat de première division anglaise",
      laLigaDescription: "Le championnat de première division espagnole",
      championsDescription: "La principale compétition européenne de clubs",
      season: "Saison 2026/27",
      currentStage: "Phase actuelle",
      matchweek: "Journée",
      teamsDisplayed: "Équipes affichées",
      currentLeader: "Équipe en tête",
      leaderPoints: "Points du leader",
      leagueTable: "Tableau du classement",
      performance: "Performances et statistiques des équipes",
      clubs: "Clubs",
      team: "Équipe",
      played: "Joués",
      won: "Gagnés",
      drawn: "Nuls",
      lost: "Perdus",
      goalsFor: "BP",
      goalsAgainst: "BC",
      goalDifference: "Diff.",
      points: "Points",
      firstPlace: "1re place",
      positions24: "Places 2 à 4",
      positions56: "Places 5 à 6",
      otherPositions: "Autres places",
    },
  },
};

export type Language = keyof typeof translations;
