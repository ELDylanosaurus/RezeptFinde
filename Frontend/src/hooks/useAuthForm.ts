import { useState, useCallback, useRef, type ChangeEvent } from 'react';

export type FieldDef = {
  initial?: string;
  validate?: (value: string, all: Record<string, string>) => string | undefined;
};

export function useAuthForm<K extends string>(fields: Record<K, FieldDef>) {
  type Values = Record<K, string>;
  type Errors = Partial<Record<K, string>>;

  const fieldsRef = useRef(fields);
  fieldsRef.current = fields;

  const [values, setValues] = useState<Values>(
    () =>
      Object.fromEntries(
        (Object.keys(fields) as K[]).map((k) => [k, fields[k].initial ?? ''])
      ) as Values
  );
  const [errors, setErrors] = useState<Errors>({});

  const valuesRef = useRef(values);
  valuesRef.current = values;

  const handleChange = useCallback(
    (field: K) => (e: ChangeEvent<HTMLInputElement>) => {
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    []
  );

  const validate = useCallback((): boolean => {
    const next: Errors = {};
    for (const key of Object.keys(fieldsRef.current) as K[]) {
      const fn = fieldsRef.current[key].validate;
      if (fn) {
        const err = fn(
          valuesRef.current[key],
          valuesRef.current as Record<string, string>
        );
        if (err) next[key] = err;
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }, []);

  return { values, errors, handleChange, validate };
}
