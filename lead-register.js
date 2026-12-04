<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <title>UDYOG | উপজেলা লিড ব্যাংক ট্র্যাকিং রেজিস্টার</title>

  <meta
    name="description"
    content="উদ্যোগ (UDYOG) উপজেলা লিড ব্যাংক ট্র্যাকিং রেজিস্টার"
  >

  <style>
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      font-family:
        Arial,
        "Noto Sans Bengali",
        "SolaimanLipi",
        sans-serif;
      background: #f3f7f5;
      color: #222;
    }

    /* =========================
       Header
    ========================= */

    header {
      background: #116b45;
      color: white;
      padding: 22px 15px;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0,0,0,.12);
    }

    header h1 {
      margin: 0 0 6px;
      font-size: 28px;
    }

    header p {
      margin: 0;
      font-size: 15px;
      opacity: .95;
    }

    /* =========================
       Container
    ========================= */

    .container {
      width: min(1200px, 94%);
      margin: 25px auto;
    }

    /* =========================
       Card
    ========================= */

    .card {
      background: white;
      border-radius: 14px;
      padding: 22px;
      margin-bottom: 22px;
      box-shadow: 0 3px 15px rgba(0,0,0,.07);
    }

    .card h2 {
      margin-top: 0;
      color: #116b45;
      font-size: 22px;
    }

    /* =========================
       Login
    ========================= */

    #login-panel {
      max-width: 500px;
      margin: 40px auto;
    }

    .login-title {
      text-align: center;
      margin-bottom: 20px;
    }

    .login-icon {
      font-size: 48px;
      margin-bottom: 10px;
    }

    label {
      display: block;
      font-weight: bold;
      margin-bottom: 7px;
    }

    input,
    select {
      width: 100%;
      padding: 12px 13px;
      border: 1px solid #ccd8d2;
      border-radius: 8px;
      font-size: 15px;
      outline: none;
      background: white;
    }

    input:focus,
    select:focus {
      border-color: #116b45;
      box-shadow: 0 0 0 2px rgba(17,107,69,.08);
    }

    .form-group {
      margin-bottom: 16px;
    }

    /* =========================
       Buttons
    ========================= */

    .btn {
      border: 0;
      border-radius: 8px;
      padding: 11px 17px;
      font-size: 15px;
      cursor: pointer;
      font-weight: bold;
      transition: .2s;
    }

    .btn:hover {
      opacity: .9;
      transform: translateY(-1px);
    }

    .btn:disabled {
      opacity: .6;
      cursor: not-allowed;
      transform: none;
    }

    .btn-primary {
      background: #116b45;
      color: white;
    }

    .btn-secondary {
      background: #64748b;
      color: white;
    }

    .btn-danger {
      background: #c62828;
      color: white;
    }

    .btn-edit {
      background: #1976d2;
      color: white;
    }

    .btn-delete {
      background: #c62828;
      color: white;
    }

    .btn-small {
      padding: 7px 10px;
      font-size: 13px;
      margin: 2px;
    }

    /* =========================
       Top user area
    ========================= */

    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      background: white;
      padding: 14px 18px;
      border-radius: 12px;
      margin-bottom: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,.06);
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .user-email {
      font-weight: bold;
      color: #116b45;
    }

    /* =========================
       Messages
    ========================= */

    .message {
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 7px;
      font-size: 14px;
    }

    .message:empty {
      display: none;
    }

    .message.success {
      background: #e7f7ed;
      color: #146c3b;
      border: 1px solid #b8e5c8;
    }

    .message.error {
      background: #fdecec;
      color: #a51d1d;
      border: 1px solid #f2baba;
    }

    /* =========================
       Form Grid
    ========================= */

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }

    .full {
      grid-column: 1 / -1;
    }

    .form-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 8px;
    }

    /* =========================
       Register section
    ========================= */

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      flex-wrap: wrap;
      margin-bottom: 15px;
    }

    .section-header h2 {
      margin: 0;
    }

    .tools {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    /* =========================
       Search
    ========================= */

    .search-box {
      margin-bottom: 15px;
    }

    .record-count {
      color: #555;
      font-size: 14px;
      margin-bottom: 12px;
    }

    /* =========================
       Table
    ========================= */

    .table-wrapper {
      width: 100%;
      overflow-x: auto;
      border: 1px solid #e1e7e4;
      border-radius: 9px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 950px;
    }

    th {
      background: #116b45;
      color: white;
      padding: 11px 9px;
      text-align: center;
      white-space: nowrap;
    }

    td {
      padding: 10px 9px;
      border-bottom: 1px solid #e6ebe8;
      text-align: center;
      vertical-align: middle;
    }

    tbody tr:nth-child(even) {
      background: #f8fbf9;
    }

    tbody tr:hover {
      background: #eef7f1;
    }

    .empty {
      padding: 30px !important;
      color: #777;
    }

    .actions {
      white-space: nowrap;
    }

    /* =========================
       Footer
    ========================= */

    footer {
      text-align: center;
      color: #666;
      padding: 25px 10px;
      font-size: 13px;
    }

    /* =========================
       Mobile
    ========================= */

    @media (max-width: 700px) {

      header h1 {
        font-size: 23px;
      }

      .container {
        width: 96%;
      }

      .card {
        padding: 16px;
      }

      .form-grid {
        grid-template-columns: 1fr;
      }

      .full {
        grid-column: auto;
      }

      .topbar {
        align-items: flex-start;
        flex-direction: column;
      }

      .form-actions,
      .tools {
        width: 100%;
      }

      .form-actions .btn,
      .tools .btn {
        flex: 1;
      }
    }

    /* =========================
       Print
    ========================= */

    @media print {

      body {
        background: white;
      }

      header {
        background: white;
        color: black;
        box-shadow: none;
        border-bottom: 2px solid #222;
      }

      #login-panel,
      .topbar,
      #record-form,
      .search-box,
      .tools,
      footer,
      .no-print {
        display: none !important;
      }

      #app-panel {
        display: block !important;
      }

      .card {
        box-shadow: none;
        padding: 0;
      }

      table {
        min-width: 100%;
      }

      th {
        background: #ddd !important;
        color: black !important;
      }
    }
  </style>
</head>

<body>

  <!-- =========================
       HEADER
  ========================= -->

  <header>
    <h1>UDYOG</h1>
    <p>উপজেলা লিড ব্যাংক ট্র্যাকিং রেজিস্টার</p>
  </header>


  <main class="container">

    <!-- =========================
         LOGIN PANEL
    ========================= -->

    <section id="login-panel" class="card">

      <div class="login-title">
        <div class="login-icon">🔐</div>

        <h2>নিরাপদ লগইন</h2>

        <p>
          উপজেলা লিড ব্যাংক ট্র্যাকিং রেজিস্টারে প্রবেশ করতে
          লগইন করুন।
        </p>
      </div>


      <form id="login-form">

        <div class="form-group">

          <label for="login-email">
            ইমেইল
          </label>

          <input
            type="email"
            id="login-email"
            placeholder="আপনার ইমেইল লিখুন"
            autocomplete="username"
            required
          >

        </div>


        <div class="form-group">

          <label for="login-password">
            পাসওয়ার্ড
          </label>

          <input
            type="password"
            id="login-password"
            placeholder="আপনার পাসওয়ার্ড লিখুন"
            autocomplete="current-password"
            required
          >

        </div>


        <button
          type="submit"
          class="btn btn-primary"
          style="width:100%;"
        >
          লগইন করুন
        </button>


        <div
          id="login-error"
          class="message"
          role="alert"
        ></div>

      </form>

    </section>


    <!-- =========================
         APPLICATION PANEL
    ========================= -->

    <section id="app-panel" hidden>

      <!-- USER BAR -->

      <div
        id="user-area"
        class="topbar"
        hidden
      >

        <div class="user-info">

          <span>👤 লগইন:</span>

          <span
            id="user-email"
            class="user-email"
          ></span>

        </div>


        <button
          type="button"
          id="logout-btn"
          class="btn btn-danger"
        >
          লগআউট
        </button>

      </div>


      <!-- =========================
           INFORMATION
      ========================= -->

      <section class="card">

        <h2>📋 রেজিস্টারের পরিচিতি</h2>

        <p>
          এই রেজিস্টারের মাধ্যমে উদ্যোগ (UDYOG) কর্মসূচির
          আওতায় উপজেলা পর্যায়ের লিড ব্যাংক সংক্রান্ত
          আবেদন/তথ্য সংরক্ষণ, অনুসন্ধান, সম্পাদনা ও
          ব্যবস্থাপনা করা যাবে।
        </p>

      </section>


      <!-- =========================
           NEW RECORD FORM
      ========================= -->

      <section class="card">

        <h2 id="form-heading">
          নতুন তথ্য যোগ করুন
        </h2>


        <form id="record-form">

          <div class="form-grid">

            <!-- Tracking -->

            <div class="form-group">

              <label for="trackingNo">
                ট্র্যাকিং নম্বর *
              </label>

              <input
                type="text"
                id="trackingNo"
                placeholder="ট্র্যাকিং নম্বর"
                required
              >

            </div>


            <!-- Date -->

            <div class="form-group">

              <label for="entryDate">
                তারিখ *
              </label>

              <input
                type="date"
                id="entryDate"
                required
              >

            </div>


            <!-- Applicant -->

            <div class="form-group">

              <label for="applicantName">
                আবেদনকারীর নাম *
              </label>

              <input
                type="text"
                id="applicantName"
                placeholder="আবেদনকারীর নাম"
                required
              >

            </div>


            <!-- Mobile -->

            <div class="form-group">

              <label for="mobile">
                মোবাইল *
              </label>

              <input
                type="tel"
                id="mobile"
                placeholder="মোবাইল নম্বর"
                required
              >

            </div>


            <!-- Receiving Branch -->

            <div class="form-group full">

              <label for="receivingBranch">
                আবেদন গ্রহণকারী ব্যাংক ও শাখা *
              </label>

              <input
                type="text"
                id="receivingBranch"
                placeholder="ব্যাংকের নাম ও শাখার নাম"
                required
              >

            </div>


            <!-- Officer -->

            <div class="form-group full">

              <label for="officerName">
                লিড ব্যাংক শাখা ব্যবস্থাপক /
                নির্ধারিত কর্মকর্তার নাম
              </label>

              <input
                type="text"
                id="officerName"
                placeholder="কর্মকর্তার নাম"
              >

            </div>


            <!-- Buttons -->

            <div class="form-actions full">

              <button
                type="submit"
                id="save-btn"
                class="btn btn-primary"
              >
                তথ্য সংরক্ষণ করুন
              </button>


              <button
                type="button"
                id="cancel-edit-btn"
                class="btn btn-secondary"
                hidden
              >
                সম্পাদনা বাতিল
              </button>

            </div>

          </div>


          <div
            id="form-message"
            class="message"
            role="status"
            aria-live="polite"
          ></div>

        </form>

      </section>


      <!-- =========================
           SAVED RECORDS
      ========================= -->

      <section class="card">

        <div class="section-header">

          <h2>
            📊 সংরক্ষিত আবেদনসমূহ
          </h2>


          <div class="tools">

            <button
              type="button"
              id="excel-btn"
              class="btn btn-primary"
            >
              📥 Excel ডাউনলোড
            </button>


            <button
              type="button"
              id="print-btn"
              class="btn btn-secondary"
            >
              🖨️ প্রিন্ট
            </button>

          </div>

        </div>


        <!-- Search -->

        <div class="search-box">

          <label for="search-input">
            🔎 তথ্য খুঁজুন
          </label>

          <input
            type="search"
            id="search-input"
            placeholder="ট্র্যাকিং নম্বর, নাম, মোবাইল, ব্যাংক বা কর্মকর্তার নাম দিয়ে খুঁজুন..."
          >

        </div>


        <!-- Count -->

        <div
          id="record-count"
          class="record-count"
        >
          মোট 0টি
        </div>


        <!-- Table -->

        <div class="table-wrapper">

          <table>

            <thead>

              <tr>

                <th>ক্রমিক</th>

                <th>
                  ট্র্যাকিং নম্বর
                </th>

                <th>
                  তারিখ
                </th>

                <th>
                  আবেদনকারীর নাম
                </th>

                <th>
                  মোবাইল
                </th>

                <th>
                  আবেদন গ্রহণকারী ব্যাংক ও শাখা
                </th>

                <th>
                  লিড ব্যাংক কর্মকর্তা
                </th>

                <th class="no-print">
                  কার্যক্রম
                </th>

              </tr>

            </thead>


            <tbody id="records-body">

              <tr>

                <td
                  colspan="8"
                  class="empty"
                >
                  কোনো তথ্য পাওয়া যায়নি।
                </td>

              </tr>

            </tbody>

          </table>

        </div>

      </section>

    </section>

  </main>


  <!-- =========================
       FOOTER
  ========================= -->

  <footer>
    UDYOG — উপজেলা লিড ব্যাংক ট্র্যাকিং রেজিস্টার
  </footer>


  <!-- =========================
       Excel Library
  ========================= -->

  <script
    src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"
  ></script>


  <!-- =========================
       Firebase / Application JS
  ========================= -->

  <script
    type="module"
    src="./lead-register.js"
  ></script>

</body>
</html>
