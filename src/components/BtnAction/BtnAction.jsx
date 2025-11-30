import styles from "./BtnAction.module.css";
import Modal from "../Modal/Modal";
import { useState } from "react";

const BtnAction = ({ icon, onClick, modalContent, className, title, tooltip }) => {
    const [open, setOpen] = useState(false);
    const handleClick = () => setOpen(true);
    const handleClose = () => setOpen(false)
    return (
        <>
            <button className={`${styles.btnAction} ${className || ""}`} onClick={handleClick} title={tooltip || ""}>
                {icon && (
                    <i className={`${icon} ${styles.icon}`}></i>
                )}
                {title}
            </button>

            {open && (
                <Modal onClose={handleClose}>
                    {typeof modalContent === "function"
                        ? modalContent({ onClose: handleClose })
                        : modalContent ?? <div>Chưa có nội dung</div>}
                </Modal>
            )}
        </>
    )
}

export default BtnAction;