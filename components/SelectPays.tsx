"use client";

type SelectPaysProps = {
  listePays: string[];
  paysChoisi?: string;
};

export default function SelectPays({ listePays, paysChoisi }: SelectPaysProps) {
  return (
    <>
      <label htmlFor="filtre-pays">Pays</label>
      <select
        id="filtre-pays"
        name="pays"
        defaultValue={paysChoisi ?? ""}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        <option value="">Tous les pays</option>
        {listePays.map((nomPays) => (
          <option key={nomPays} value={nomPays}>
            {nomPays}
          </option>
        ))}
      </select>
    </>
  );
}
