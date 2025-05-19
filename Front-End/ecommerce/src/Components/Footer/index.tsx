
export default function Footer(){

    return(
        <>
            <footer className="bg-rose-200 max-h-[400px] text-white py-4">
                <div className="max-w-screen-xl mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div>
                        <a href="https://www.linkedin.com/in/derich-rosario/" className="text-sm font-semibold mb-1 text-center">Desenvolvido por Derich Rosário</a>
                    </div>

                    <div className="md:col-span-1">
                        <h3 className="text-sm font-semibold mb-1 text-center">Contato</h3>
                        <p className="text-center text-sm">Email: sandra.rosario@voceperfumada.com.br</p>
                        <p className="text-center text-sm">Telefone: (11) 99637-2103</p>
                    </div>
                    </div>
                </div>
            </footer>

        </>
    )
}