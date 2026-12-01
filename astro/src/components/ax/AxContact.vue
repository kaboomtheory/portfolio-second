<script setup lang="ts">
/**
 * Contact block for the Index concept: poster headline, block buttons, and the
 * message form, which opens in place. Same /api/contact request and Turnstile check as before.
 */
import { useRuntimeConfig } from '~/shims/nuxt'
import { computed, nextTick, ref } from 'vue'
import TurnstileWidget from '~/components/TurnstileWidget.vue'
import { socialLinks } from '~/data/site'

const props = defineProps<{
  linkedinHref?: string
  resumeHref?: string
}>()

const resolvedLinkedin = computed(() => {
  if (props.linkedinHref) return props.linkedinHref
  const found = socialLinks.find((l) => /linkedin/i.test(l.label))
  return found?.href ?? 'https://www.linkedin.com/in/bryan-mendez/'
})

const name = ref('')
const email = ref('')
const subject = ref('')
const message = ref('')
const website = ref('')
const turnstileToken = ref('')
const turnstileRef = ref<InstanceType<typeof TurnstileWidget> | null>(null)
const turnstileDisabled = useRuntimeConfig().public.turnstileDisabled

const submitting = ref(false)
const success = ref(false)
const formError = ref('')
const sentName = ref('')
const nameInputRef = ref<HTMLInputElement | null>(null)
const open = ref(false)

async function openForm() {
  open.value = true
  await nextTick()
  nameInputRef.value?.focus()
}

const thankYouFirstName = computed(() => {
  const raw = sentName.value.trim()
  if (!raw) return ''
  return raw.split(/\s+/)[0] ?? ''
})


function getFetchStatus(e: unknown): number | undefined {
  return (e as { statusCode?: number })?.statusCode ?? (e as { response?: { status?: number } })?.response?.status
}

function getFetchMessage(e: unknown): string | undefined {
  const err = e as {
    statusMessage?: string
    message?: string
    data?: { statusMessage?: string, message?: string }
  }
  return (
    err.data?.statusMessage
    || err.data?.message
    || err.statusMessage
    || err.message
  )
}

async function onSubmit() {
  formError.value = ''
  success.value = false
  if (!turnstileDisabled && !turnstileToken.value) {
    formError.value = 'Complete the verification challenge first.'
    return
  }
  submitting.value = true
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.value,
        email: email.value,
        subject: subject.value,
        message: message.value,
        website: website.value,
        turnstileToken: turnstileToken.value,
      }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw { statusCode: res.status, data }
    }
    sentName.value = name.value.trim()
    success.value = true
    name.value = ''
    email.value = ''
    subject.value = ''
    message.value = ''
    website.value = ''
    turnstileRef.value?.reset()
  } catch (e: unknown) {
    const status = getFetchStatus(e)
    const msg = getFetchMessage(e)
    if (status === 429) {
      formError.value = 'Too many attempts. Please wait a moment and try again.'
    } else if (status === 403) {
      formError.value = 'Verification failed. Please complete the challenge again.'
    } else if (status === 503 || status === 502) {
      formError.value = msg || 'Could not send your message. Check Resend domain verification and try again.'
    } else if (status === 400) {
      formError.value = msg || 'Please check the fields and try again.'
    } else {
      formError.value = 'Something went wrong sending your message. Please try again later.'
    }
    turnstileRef.value?.reset()
  } finally {
    submitting.value = false
  }
}

async function sendAnother() {
  formError.value = ''
  sentName.value = ''
  success.value = false
  open.value = true
  await nextTick()
  nameInputRef.value?.focus()
}

</script>

<template>
  <div class="axc">
    <h2 id="contact-heading" class="axc__h">Let’s work<br />together.</h2>

    <div class="axc__body">
      <div v-if="!open && !success" class="axc__actions">
        <button type="button" class="ax-btn" aria-controls="contact-form" :aria-expanded="open" @click="openForm">
          Send a message <span class="ax-btn__a" aria-hidden="true">→</span>
        </button>
        <a :href="resolvedLinkedin" class="ax-btn ax-btn--line" target="_blank" rel="noopener noreferrer">
          LinkedIn <span class="ax-btn__a" aria-hidden="true">↗</span><span class="ax-sr"> (opens in new tab)</span>
        </a>
        <a v-if="resumeHref" :href="resumeHref" class="ax-btn ax-btn--line" target="_blank" rel="noopener noreferrer">
          Resume <span class="ax-btn__a" aria-hidden="true">↗</span><span class="ax-sr"> (opens in new tab)</span>
        </a>
      </div>

      <form v-else-if="!success" id="contact-form" class="axc__form" novalidate @submit.prevent="onSubmit">
        <label class="axc__field">
          <span class="ax-meta">Name</span>
          <input ref="nameInputRef" v-model="name" type="text" name="name" autocomplete="name" required maxlength="120" :disabled="submitting">
        </label>
        <label class="axc__field">
          <span class="ax-meta">Email</span>
          <input v-model="email" type="email" name="email" autocomplete="email" required maxlength="254" :disabled="submitting">
        </label>
        <label class="axc__field axc__field--full">
          <span class="ax-meta">Subject (optional)</span>
          <input v-model="subject" type="text" name="subject" autocomplete="off" maxlength="200" :disabled="submitting">
        </label>
        <label class="axc__field axc__field--full">
          <span class="ax-meta">Message</span>
          <textarea v-model="message" name="message" rows="4" required maxlength="10000" :disabled="submitting" />
        </label>
        <label class="axc__hp" aria-hidden="true">
          <span>Website</span>
          <input v-model="website" tabindex="-1" autocomplete="off" type="text" name="website">
        </label>
        <p v-if="formError" class="axc__error" role="alert">{{ formError }}</p>
        <TurnstileWidget
          v-if="!turnstileDisabled"
          ref="turnstileRef"
          v-model="turnstileToken"
          action="contact"
          :ready="open"
          @error="formError = $event"
        />
        <div class="axc__actions axc__field--full">
          <button type="submit" class="ax-btn" :disabled="submitting || (!turnstileDisabled && !turnstileToken)">
            {{ submitting ? 'Sending' : 'Send message' }} <span class="ax-btn__a" aria-hidden="true">→</span>
          </button>
        </div>
      </form>

      <div v-else class="axc__done" role="status" aria-live="assertive" tabindex="-1">
        <p class="ax-q">Sent</p>
        <p class="axc__lead">Thanks{{ thankYouFirstName ? `, ${thankYouFirstName}` : '' }}. I'll reply as soon as I can.</p>
        <button type="button" class="ax-btn ax-btn--line" @click="sendAnother">Send another</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.axc {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--ax-gut);
  row-gap: 40px;
  margin-top: clamp(28px, 4vw, 56px);
}

.axc__h {
  grid-column: 1 / span 12;
  font-weight: 800;
  font-size: clamp(64px, 12.6vw, 220px);
  line-height: 0.84;
  letter-spacing: -0.06em;
  margin-left: -0.04em;
}

.axc__body {
  grid-column: 7 / span 6;
}

.axc__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.axc__form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px 16px;
}

.axc__field {
  display: grid;
  gap: 6px;
}

.axc__field--full {
  grid-column: 1 / -1;
}

.axc__field input,
.axc__field textarea {
  width: 100%;
  padding: 10px 0;
  border: 0;
  border-bottom: 1px solid var(--ax-line-strong);
  border-radius: 0;
  background: transparent;
  color: var(--ax-ink);
  font: 500 17px/1.4 var(--ax-sans);
  outline: none;
  resize: vertical;
}

.axc__field input:focus,
.axc__field textarea:focus {
  border-bottom-color: var(--ax-signal);
  box-shadow: 0 1px 0 var(--ax-signal);
}

.axc__hp {
  position: absolute;
  left: -9999px;
}

.axc__error {
  grid-column: 1 / -1;
  color: #b4232a;
  font-size: 14px;
}

.axc__done {
  display: grid;
  gap: 14px;
  justify-items: start;
}

.axc__lead {
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.ax-btn:disabled {
  opacity: 0.5;
  cursor: default;
}

@media (max-width: 820px) {
  .axc__h {
    font-size: 17vw;
  }

  .axc__body {
    grid-column: 1 / -1;
  }

  .axc__form {
    grid-template-columns: 1fr;
  }
}
</style>
