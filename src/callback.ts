// Sign-in return page for web accounts (TensorPass / OpenRouter).
// AiConnect is configured with signInCallback: '/callback.html', and this
// module hands the return parameters back to the SDK, which completes the
// sign-in in the opener tab. No credentials pass through this site's code.
import { finishSignIn } from '@tensorpass/aiconnect/callback';

finishSignIn();
