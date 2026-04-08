import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'

export type AppLanguage = 'es' | 'en'

export function useLanguage() {
  const { i18n } = useTranslation()

  const currentLanguage = i18n.language.startsWith('en') ? 'en' : 'es'

  async function changeLanguage(lang: AppLanguage) {
    await i18n.changeLanguage(lang)
    // Si hay sesión activa, persistir en el perfil de Supabase
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase
        .from('profiles')
        .update({ idioma: lang })
        .eq('id', user.id)
    }
  }

  return { currentLanguage, changeLanguage }
}
