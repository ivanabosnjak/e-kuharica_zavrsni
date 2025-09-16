import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export function useSubscribe() {
  const [message, setMessage] = useState('');

  const subscribe = async (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setMessage("Unesite ispravnu email adresu.");
      return false;
    }

    // Provjera da li je email već pretplaćen
    const { data: existing, error:fetchError } = await supabase
      .from('CONTACT')
      .select('id, is_subscribed')
      .eq('email', email)
      .maybeSingle();

   
    if (fetchError) {
      console.error(fetchError);
      setMessage('Došlo je do greške. Pokušajte ponovno.');
      return false;
    }

    if (existing) {
      if (existing.is_subscribed) {
        setMessage("Ovaj email je već pretplaćen.");
        return false;
      } else {
        // Ako postoji ali je unsubscribed → update
        const { error: updateError } = await supabase
          .from('CONTACT')
          .update({ is_subscribed: true })
          .eq('id', existing.id);

        if (updateError) {
          console.error(updateError);
          setMessage("Došlo je do greške. Pokušajte ponovno.");
          return false;
        }

        setMessage("Ponovno ste se pretplatili!");
        return true;
      }
    }

     // Unos u bazu
    const { error: insertError} = await supabase
      .from('CONTACT')
      .insert([{ email, is_subscribed: true }]);

    if (insertError) {
      console.error(insertError);
      setMessage("Došlo je do greške. Pokušajte ponovno.");
      return false;
    }

    setMessage('Uspješno ste se pretplatili!');
    return true;
  };

  return { subscribe, message, setMessage };
}
