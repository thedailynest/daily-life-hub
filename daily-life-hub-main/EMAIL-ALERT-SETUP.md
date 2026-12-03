# DailyNest Login Email Alert

This package includes the My Profile section and login-alert integration.

EmailJS details already added:
- Service ID: `service_2r0zy5t`
- Template ID: `template_z6q0jvj`

The EmailJS Public Key has now been added to `app.js`.

Your EmailJS template should use these variables, which match the existing template fields:
- `{{name}}`
- `{{time}}`
- `{{user_email}}`
- `{{login_time}}`
- `{{device}}`
- `{{email}}`

Keep the template's **To Email** set to the inbox where you want DailyNest login alerts delivered. Save the template. The alert is attempted after a successful, email-verified login. If EmailJS is unavailable, DailyNest login still works.

For safety, never add your Gmail password or EmailJS Private Key to website code. In EmailJS, restrict allowed origins to `https://thedailynest.github.io` where supported.
