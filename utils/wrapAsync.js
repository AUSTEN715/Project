module.exports = (fn) => {
    return (req,res,next) => { // excute fn function
        fn(req,res,next).catch(next); 
    };
};